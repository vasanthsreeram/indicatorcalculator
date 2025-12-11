"""
Impact Indicator Calculator - Flask Web Application
Includes LCA (Life Cycle Assessment) calculations for carbon footprint
"""

from flask import Flask, render_template, request, jsonify, session, Response
import csv
import io
from datetime import datetime

app = Flask(__name__, static_folder='.')
app.secret_key = 'impact-indicator-calculator-secret-key'

# =============================================================================
# INDICATOR DEFINITIONS (matching existing JS indicator IDs)
# =============================================================================

INDICATORS = {
    'economic': [
        {'id': 'roi', 'name': 'Return on Investment (ROI)', 'description': 'Measures profitability of production activities'},
        {'id': 'bcr', 'name': 'BCR/NPV', 'description': 'Benefit-Cost Ratio and Net Present Value analysis'},
        {'id': 'tax', 'name': 'Tax Contribution', 'description': 'Contribution to government revenue through taxes'},
        {'id': 'trade', 'name': 'Trade Balance', 'description': 'Difference between export and import values'},
        {'id': 'surplus', 'name': 'Consumer Surplus', 'description': 'Economic welfare measures for market participants'},
    ],
    'social': [
        {'id': 'ltifr', 'name': 'Lost Time Injury Frequency Rate (LTIFR)', 'description': 'Occupational health and safety metric'},
        {'id': 'gender', 'name': 'Gender Inequality', 'description': 'Measures gender pay gap and employment ratios'},
        {'id': 'access', 'name': 'Access to Services', 'description': 'Worker access to water and electricity'},
        {'id': 'labor', 'name': 'Labor Standards', 'description': 'Labor audit compliance and grievance metrics'},
    ],
    'environmental': [
        {'id': 'carbon', 'name': 'Carbon Footprint (LCA)', 'description': 'GHG emissions with LCA - Scope 1, 2, 3'},
        {'id': 'material', 'name': 'Material Footprint', 'description': 'Raw material consumption assessment'},
        {'id': 'water', 'name': 'Water Footprint', 'description': 'Water consumption and quality metrics'},
        {'id': 'waste', 'name': 'Waste', 'description': 'Solid and hazardous waste generation'},
        {'id': 'air', 'name': 'Air Quality', 'description': 'Air pollutant concentrations vs WHO limits'},
        {'id': 'esv', 'name': 'Ecosystem Service Value (ESV)', 'description': 'Monetary valuation of ecosystem services'},
        {'id': 'energy', 'name': 'Energy Efficiency', 'description': 'Energy intensity and renewable percentage'},
    ]
}

# =============================================================================
# LCA EMISSION FACTORS (kg CO2e per unit)
# =============================================================================

LCA_EMISSION_FACTORS = {
    # Fuel combustion (Scope 1) - kg CO2e per liter
    'diesel': 2.68,
    'petrol': 2.31,
    'lpg': 1.51,
    'natural_gas': 2.0,  # per m3

    # Electricity (Scope 2) - kg CO2e per kWh (varies by grid)
    'electricity_grid_avg': 0.5,
    'electricity_coal': 0.9,
    'electricity_gas': 0.4,
    'electricity_renewable': 0.02,

    # Materials (Scope 3 - Upstream) - kg CO2e per kg
    'steel': 1.85,
    'aluminum': 8.14,
    'plastic_pe': 1.8,
    'plastic_pvc': 2.4,
    'cement': 0.9,
    'glass': 0.85,
    'paper': 1.1,
    'cotton': 5.9,
    'polyester': 5.5,
    'wood': 0.3,

    # Transport (Scope 3) - kg CO2e per tonne-km
    'transport_road': 0.1,
    'transport_rail': 0.03,
    'transport_sea': 0.015,
    'transport_air': 0.8,

    # Waste treatment (Scope 3 - Downstream) - kg CO2e per kg
    'waste_landfill': 0.5,
    'waste_incineration': 0.9,
    'waste_recycled': 0.1,

    # Water (Scope 3) - kg CO2e per m3
    'water_supply': 0.344,
    'wastewater_treatment': 0.708,
}

# =============================================================================
# ROUTES
# =============================================================================

@app.route('/')
def index():
    """Landing page - serves the main single-page app"""
    return render_template('index.html', indicators=INDICATORS)

@app.route('/api/calculate', methods=['POST'])
def calculate():
    """API endpoint to calculate all selected indicators"""
    data = request.get_json()
    selected = data.get('selected', {})
    inputs = data.get('inputs', {})

    results = []

    # Economic calculations
    if 'roi' in selected.get('economic', []):
        results.append(calculate_roi(inputs))
    if 'bcr' in selected.get('economic', []):
        results.append(calculate_bcr_npv(inputs))
    if 'tax' in selected.get('economic', []):
        results.append(calculate_tax(inputs))
    if 'trade' in selected.get('economic', []):
        results.append(calculate_trade_balance(inputs))
    if 'surplus' in selected.get('economic', []):
        results.append(calculate_surplus(inputs))

    # Social calculations
    if 'ltifr' in selected.get('social', []):
        results.append(calculate_ltifr(inputs))
    if 'gender' in selected.get('social', []):
        results.append(calculate_gender(inputs))
    if 'access' in selected.get('social', []):
        results.append(calculate_services(inputs))
    if 'labor' in selected.get('social', []):
        results.append(calculate_labor(inputs))

    # Environmental calculations (with LCA for carbon)
    if 'carbon' in selected.get('environmental', []):
        results.append(calculate_carbon_lca(inputs))
    if 'material' in selected.get('environmental', []):
        results.append(calculate_material(inputs))
    if 'water' in selected.get('environmental', []):
        results.append(calculate_water(inputs))
    if 'waste' in selected.get('environmental', []):
        results.append(calculate_waste(inputs))
    if 'air' in selected.get('environmental', []):
        results.append(calculate_air(inputs))
    if 'esv' in selected.get('environmental', []):
        results.append(calculate_esv(inputs))
    if 'energy' in selected.get('environmental', []):
        results.append(calculate_energy(inputs))

    return jsonify({'results': results, 'lca_breakdown': get_lca_breakdown(inputs) if 'carbon' in selected.get('environmental', []) else None})

@app.route('/api/lca-factors')
def get_lca_factors():
    """Return LCA emission factors for client-side display"""
    return jsonify(LCA_EMISSION_FACTORS)

def get_lca_breakdown(data):
    """Get detailed LCA breakdown for carbon footprint"""
    breakdown = {
        'scope1': {'name': 'Scope 1 (Direct Emissions)', 'items': []},
        'scope2': {'name': 'Scope 2 (Electricity)', 'items': []},
        'scope3': {'name': 'Scope 3 (Value Chain)', 'items': []},
    }

    # Scope 1 breakdown
    for i in range(1, 4):
        fuel_type = data.get(f'fuel_type_{i}', '')
        fuel_qty = get_float(data, f'fuel_qty_{i}')
        if fuel_type and fuel_qty > 0:
            ef = get_float(data, f'fuel_ef_{i}') or float(fuel_type)
            emissions = fuel_qty * ef
            breakdown['scope1']['items'].append({
                'name': f'Fuel {i}',
                'quantity': fuel_qty,
                'ef': ef,
                'emissions': emissions
            })

    # Scope 2 breakdown
    elec = get_float(data, 'electricity_kwh')
    if elec > 0:
        grid_ef = get_float(data, 'custom_grid_ef') or float(data.get('grid_region', '0.445'))
        breakdown['scope2']['items'].append({
            'name': 'Electricity',
            'quantity': elec,
            'ef': grid_ef,
            'emissions': elec * grid_ef
        })

    # Scope 3 breakdown
    for i in range(1, 4):
        mat_type = data.get(f'material_type_{i}', '')
        mat_qty = get_float(data, f'material_qty_{i}')
        if mat_type and mat_qty > 0:
            ef = get_float(data, f'material_ef_{i}') or float(mat_type)
            emissions = mat_qty * ef
            breakdown['scope3']['items'].append({
                'name': f'Material {i}',
                'quantity': mat_qty,
                'ef': ef,
                'emissions': emissions
            })

    return breakdown

@app.route('/export')
def export_csv():
    """Export results to CSV"""
    results = session.get('results', [])

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(['Category', 'Indicator', 'Value', 'Details'])

    for r in results:
        details = '; '.join([f"{k}: {v}" for k, v in r.get('details', {}).items()])
        writer.writerow([r['category'], r['name'], r['value'], details])

    output.seek(0)
    return Response(
        output.getvalue(),
        mimetype='text/csv',
        headers={'Content-Disposition': f'attachment;filename=impact_results_{datetime.now().strftime("%Y%m%d")}.csv'}
    )

# =============================================================================
# CALCULATION FUNCTIONS - ECONOMIC
# =============================================================================

def get_float(data, key, default=0.0):
    """Safely get float from form data"""
    try:
        return float(data.get(key, default))
    except (ValueError, TypeError):
        return default

def calculate_roi(data):
    """Calculate Return on Investment"""
    net_income = get_float(data, 'net_income')
    total_investment = get_float(data, 'total_investment')

    roi = (net_income / total_investment * 100) if total_investment else 0

    return {
        'name': 'ROI / Profitability',
        'category': 'Economic',
        'value': f'{roi:.2f}%',
        'details': {
            'Net Income': f'${net_income:,.2f}',
            'Total Investment': f'${total_investment:,.2f}'
        }
    }

def calculate_bcr_npv(data):
    """Calculate Benefit-Cost Ratio and Net Present Value"""
    benefits = get_float(data, 'pv_benefits')
    costs = get_float(data, 'pv_costs')
    discount_rate = get_float(data, 'discount_rate', 10) / 100
    years = int(get_float(data, 'project_years', 1))

    # Simple NPV calculation
    npv = benefits - costs
    bcr = (benefits / costs) if costs else 0

    return {
        'name': 'BCR / NPV',
        'category': 'Economic',
        'value': f'BCR: {bcr:.2f}, NPV: ${npv:,.2f}',
        'details': {
            'PV Benefits': f'${benefits:,.2f}',
            'PV Costs': f'${costs:,.2f}',
            'Discount Rate': f'{discount_rate*100:.1f}%'
        }
    }

def calculate_tax(data):
    """Calculate Tax Contribution"""
    income_tax = get_float(data, 'income_tax')
    vat = get_float(data, 'vat')
    duties = get_float(data, 'duties')
    fuel_tax = get_float(data, 'fuel_tax')

    total = income_tax + vat + duties + fuel_tax

    return {
        'name': 'Tax Contribution',
        'category': 'Economic',
        'value': f'${total:,.2f}',
        'details': {
            'Income Tax': f'${income_tax:,.2f}',
            'VAT': f'${vat:,.2f}',
            'Duties': f'${duties:,.2f}',
            'Fuel Tax': f'${fuel_tax:,.2f}'
        }
    }

def calculate_trade_balance(data):
    """Calculate Trade Balance"""
    exports = get_float(data, 'export_value')
    imports = get_float(data, 'import_value')

    balance = exports - imports
    status = 'Surplus' if balance > 0 else ('Deficit' if balance < 0 else 'Balanced')

    return {
        'name': 'Trade Balance',
        'category': 'Economic',
        'value': f'${balance:,.2f} ({status})',
        'details': {
            'Export Value': f'${exports:,.2f}',
            'Import Value': f'${imports:,.2f}'
        }
    }

def calculate_surplus(data):
    """Calculate Consumer/Producer Surplus"""
    wtp = get_float(data, 'wtp_price')
    market = get_float(data, 'market_price')
    quantity = get_float(data, 'quantity')
    pct_willing = get_float(data, 'pct_willing', 100) / 100

    consumer_surplus = (wtp - market) * quantity * pct_willing if market else 0

    return {
        'name': 'Consumer/Producer Surplus',
        'category': 'Economic',
        'value': f'${consumer_surplus:,.2f}',
        'details': {
            'WTP Price': f'${wtp:,.2f}',
            'Market Price': f'${market:,.2f}',
            'Quantity': f'{quantity:,.0f}'
        }
    }

# =============================================================================
# CALCULATION FUNCTIONS - SOCIAL
# =============================================================================

def calculate_ltifr(data):
    """Calculate Lost Time Injury Frequency Rate"""
    injuries = get_float(data, 'num_injuries')
    hours = get_float(data, 'total_hours')

    ltifr = (injuries / hours * 1_000_000) if hours else 0

    return {
        'name': 'LTIFR',
        'category': 'Social',
        'value': f'{ltifr:.2f} per million hours',
        'details': {
            'Number of Injuries': f'{injuries:.0f}',
            'Total Hours Worked': f'{hours:,.0f}'
        }
    }

def calculate_gender(data):
    """Calculate Gender Inequality metrics"""
    male_wage = get_float(data, 'male_wage')
    female_wage = get_float(data, 'female_wage')
    male_emp = get_float(data, 'male_employees')
    female_emp = get_float(data, 'female_employees')

    pay_gap = ((male_wage - female_wage) / male_wage * 100) if male_wage else 0
    emp_ratio = (female_emp / male_emp) if male_emp else 0

    return {
        'name': 'Gender Inequality Index',
        'category': 'Social',
        'value': f'Pay Gap: {pay_gap:.1f}%, Ratio: {emp_ratio:.2f}',
        'details': {
            'Male Avg Wage': f'${male_wage:,.2f}',
            'Female Avg Wage': f'${female_wage:,.2f}',
            'Employment Ratio (F/M)': f'{emp_ratio:.2f}'
        }
    }

def calculate_services(data):
    """Calculate Access to Services"""
    water_access = get_float(data, 'water_beneficiaries')
    elec_access = get_float(data, 'electricity_beneficiaries')
    total_workers = get_float(data, 'total_workers')

    water_pct = (water_access / total_workers * 100) if total_workers else 0
    elec_pct = (elec_access / total_workers * 100) if total_workers else 0

    return {
        'name': 'Access to Services',
        'category': 'Social',
        'value': f'Water: {water_pct:.1f}%, Electricity: {elec_pct:.1f}%',
        'details': {
            'Total Workers': f'{total_workers:.0f}',
            'Water Access': f'{water_access:.0f} ({water_pct:.1f}%)',
            'Electricity Access': f'{elec_access:.0f} ({elec_pct:.1f}%)'
        }
    }

def calculate_labor(data):
    """Calculate Labor Standards compliance"""
    non_compliances = get_float(data, 'non_compliances')
    grievances = get_float(data, 'grievances')

    total = non_compliances + grievances

    return {
        'name': 'Labor Standards',
        'category': 'Social',
        'value': f'{total:.0f} total issues',
        'details': {
            'Non-compliances': f'{non_compliances:.0f}',
            'Grievances': f'{grievances:.0f}'
        }
    }

# =============================================================================
# CALCULATION FUNCTIONS - ENVIRONMENTAL (with LCA)
# =============================================================================

def calculate_carbon_lca(data):
    """
    Calculate Carbon Footprint using LCA methodology
    Matches existing JS field IDs: fuel_type_1/2/3, fuel_qty_1/2/3, electricity_kwh, etc.
    Includes Scope 1, 2, and 3 emissions
    """
    scope1 = 0
    scope2 = 0
    scope3 = 0

    # Scope 1: Direct emissions from fuel combustion (up to 3 fuel types)
    for i in range(1, 4):
        fuel_type = data.get(f'fuel_type_{i}', '')
        fuel_qty = get_float(data, f'fuel_qty_{i}')
        custom_ef = get_float(data, f'fuel_ef_{i}')

        if fuel_type and fuel_qty > 0:
            ef = custom_ef if custom_ef > 0 else float(fuel_type)
            scope1 += fuel_qty * ef

    # Scope 2: Indirect emissions from purchased electricity
    electricity = get_float(data, 'electricity_kwh')
    grid_ef = float(data.get('grid_region', '0.445'))  # Default world average
    custom_grid_ef = get_float(data, 'custom_grid_ef')
    final_grid_ef = custom_grid_ef if custom_grid_ef > 0 else grid_ef
    scope2 = electricity * final_grid_ef

    # Scope 3: Value chain emissions (materials - up to 3 types)
    for i in range(1, 4):
        material_type = data.get(f'material_type_{i}', '')
        material_qty = get_float(data, f'material_qty_{i}')
        custom_ef = get_float(data, f'material_ef_{i}')

        if material_type and material_qty > 0:
            ef = custom_ef if custom_ef > 0 else float(material_type)
            scope3 += material_qty * ef

    # Total emissions
    total = scope1 + scope2 + scope3

    # Convert to appropriate units
    if total >= 1000:
        display_value = f'{total/1000:.2f} tonnes CO2e'
    else:
        display_value = f'{total:.2f} kg CO2e'

    return {
        'name': 'Carbon Footprint (LCA)',
        'category': 'Environment',
        'value': display_value,
        'details': {
            'Scope 1 (Direct Fuel)': f'{scope1:.2f} kg CO2e',
            'Scope 2 (Electricity)': f'{scope2:.2f} kg CO2e',
            'Scope 3 (Materials)': f'{scope3:.2f} kg CO2e',
            'Total': f'{total:.2f} kg CO2e'
        }
    }

def calculate_material(data):
    """Calculate Material Footprint - matches existing JS field IDs"""
    biomass = get_float(data, 'biomass')
    fossil = get_float(data, 'fossil_fuels')
    metal = get_float(data, 'metal_ores')
    minerals = get_float(data, 'minerals')

    total = biomass + fossil + metal + minerals

    return {
        'name': 'Material Footprint',
        'category': 'Environment',
        'value': f'{total:,.2f} tonnes',
        'details': {
            'Biomass': f'{biomass:,.2f} tonnes',
            'Fossil Fuels': f'{fossil:,.2f} tonnes',
            'Metal Ores': f'{metal:,.2f} tonnes',
            'Non-metallic Minerals': f'{minerals:,.2f} tonnes'
        }
    }

def calculate_water(data):
    """Calculate Water Footprint - matches existing JS field IDs"""
    blue = get_float(data, 'blue_water')
    green = get_float(data, 'green_water')
    grey = get_float(data, 'grey_water')
    stress_index = float(data.get('water_stress', '0.5'))
    bod = get_float(data, 'bod_level')

    total = (blue + green + grey) * stress_index
    bod_standard = 30
    bod_status = 'Compliant' if bod <= bod_standard else 'Exceeds'

    return {
        'name': 'Water Footprint',
        'category': 'Environment',
        'value': f'{total:,.2f} m3, BOD: {bod:.2f} mg/L ({bod_status})',
        'details': {
            'Blue Water': f'{blue:,.2f} m3',
            'Green Water': f'{green:,.2f} m3',
            'Grey Water': f'{grey:,.2f} m3',
            'Water Stress Index': f'{stress_index:.2f}',
            'BOD Level': f'{bod:.2f} mg/L'
        }
    }

def calculate_waste(data):
    """Calculate Waste metrics - matches existing JS field IDs"""
    solid_gen = get_float(data, 'solid_generated')
    solid_rec = get_float(data, 'solid_recycled')
    solid_reu = get_float(data, 'solid_reused')
    solid_net = solid_gen - solid_rec - solid_reu
    solid_rec_rate = ((solid_rec + solid_reu) / solid_gen * 100) if solid_gen > 0 else 0

    haz_gen = get_float(data, 'hazard_generated')
    haz_disp = get_float(data, 'hazard_disposed')
    haz_treat = get_float(data, 'hazard_treated')
    haz_net = haz_gen - haz_disp - haz_treat

    return {
        'name': 'Waste Generated',
        'category': 'Environment',
        'value': f'Solid: {solid_net:,.2f} t ({solid_rec_rate:.1f}% recycled), Hazardous: {haz_net:,.2f} t',
        'details': {
            'Solid Generated': f'{solid_gen:,.2f} tonnes',
            'Solid Recycled': f'{solid_rec:,.2f} tonnes',
            'Solid Reused': f'{solid_reu:,.2f} tonnes',
            'Hazardous Generated': f'{haz_gen:,.2f} tonnes',
            'Hazardous Disposed': f'{haz_disp:,.2f} tonnes'
        }
    }

def calculate_air(data):
    """Calculate Air Quality metrics - matches existing JS field IDs"""
    nox = get_float(data, 'nox_level')
    so2 = get_float(data, 'so2_level')
    pm25 = get_float(data, 'pm25_level')

    # WHO limits
    nox_status = 'Compliant' if nox <= 40 else 'Exceeds'
    so2_status = 'Compliant' if so2 <= 20 else 'Exceeds'
    pm25_status = 'Compliant' if pm25 <= 15 else 'Exceeds'

    violations = (1 if nox > 40 else 0) + (1 if so2 > 20 else 0) + (1 if pm25 > 15 else 0)
    overall = f'{violations} violation(s)' if violations > 0 else 'All Compliant'

    return {
        'name': 'Air Quality',
        'category': 'Environment',
        'value': f'NOx: {nox:.2f} ({nox_status}), SO2: {so2:.2f} ({so2_status}), PM2.5: {pm25:.2f} ({pm25_status}) - {overall}',
        'details': {
            'NOx': f'{nox:.2f} ug/m3 (limit: 40)',
            'SO2': f'{so2:.2f} ug/m3 (limit: 20)',
            'PM2.5': f'{pm25:.2f} ug/m3 (limit: 15)'
        }
    }

def calculate_esv(data):
    """Calculate Ecosystem Service Value - matches existing JS field IDs"""
    forest_esv = get_float(data, 'forest_area') * 1350
    wetland_esv = get_float(data, 'wetland_area') * 5500
    grassland_esv = get_float(data, 'grassland_area') * 2500
    cropland_esv = get_float(data, 'cropland_area') * 500

    total_base = forest_esv + wetland_esv + grassland_esv + cropland_esv

    land_converted = get_float(data, 'land_converted')
    land_restored = get_float(data, 'land_restored')
    esv_lost = get_float(data, 'esv_lost')
    esv_gained = get_float(data, 'esv_gained')

    net_change = (land_restored * esv_gained) - (land_converted * esv_lost)
    final_esv = total_base + net_change

    return {
        'name': 'Ecosystem Service Value',
        'category': 'Environment',
        'value': f'${final_esv:,.2f}/yr (Net change: ${net_change:,.2f}/yr)',
        'details': {
            'Forest ESV': f'${forest_esv:,.2f}/yr',
            'Wetland ESV': f'${wetland_esv:,.2f}/yr',
            'Grassland ESV': f'${grassland_esv:,.2f}/yr',
            'Cropland ESV': f'${cropland_esv:,.2f}/yr',
            'Net Change': f'${net_change:,.2f}/yr'
        }
    }

def calculate_energy(data):
    """Calculate Energy Efficiency - matches existing JS field IDs"""
    energy_input = get_float(data, 'energy_input')
    energy_output = get_float(data, 'energy_output')
    production_output = get_float(data, 'production_output')
    renewable_energy = get_float(data, 'renewable_energy')

    efficiency = (energy_output / energy_input * 100) if energy_input > 0 else 0
    intensity = (energy_input / production_output) if production_output > 0 else 0
    renewable_pct = (renewable_energy / energy_input * 100) if energy_input > 0 else 0

    return {
        'name': 'Energy Efficiency',
        'category': 'Environment',
        'value': f'Efficiency: {efficiency:.1f}%, Intensity: {intensity:.2f} kWh/unit, Renewable: {renewable_pct:.1f}%',
        'details': {
            'Energy Input': f'{energy_input:,.2f} kWh',
            'Energy Output': f'{energy_output:,.2f} kWh',
            'Production Output': f'{production_output:,.0f} units',
            'Renewable Energy': f'{renewable_energy:,.2f} kWh'
        }
    }

# =============================================================================
# RUN APPLICATION
# =============================================================================

if __name__ == '__main__':
    app.run(debug=True, port=5000)
