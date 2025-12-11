"""
Impact Indicator Calculator - Flask Web Application
Includes LCA (Life Cycle Assessment) calculations for carbon footprint
"""

from flask import Flask, render_template, request, jsonify, session, Response
import csv
import io
from datetime import datetime

app = Flask(__name__)
app.secret_key = 'impact-indicator-calculator-secret-key'

# =============================================================================
# INDICATOR DEFINITIONS
# =============================================================================

INDICATORS = {
    'economic': [
        {'id': 'roi', 'name': 'ROI / Profitability', 'description': 'Return on Investment measures the profitability of production activities'},
        {'id': 'bcr_npv', 'name': 'BCR / NPV', 'description': 'Benefit-Cost Ratio and Net Present Value analysis'},
        {'id': 'tax', 'name': 'Tax Contribution', 'description': 'Contribution to government revenue through various taxes'},
        {'id': 'trade_balance', 'name': 'Trade Balance', 'description': 'Difference between export and import values'},
        {'id': 'surplus', 'name': 'Consumer/Producer Surplus', 'description': 'Economic welfare measures for market participants'},
    ],
    'social': [
        {'id': 'ltifr', 'name': 'LTIFR', 'description': 'Lost Time Injury Frequency Rate - occupational health metric'},
        {'id': 'gender', 'name': 'Gender Inequality Index', 'description': 'Measures gender pay gap and employment ratios'},
        {'id': 'services', 'name': 'Access to Services', 'description': 'Worker access to water and electricity'},
        {'id': 'labor', 'name': 'Labor Standards', 'description': 'Labor audit compliance and grievance metrics'},
    ],
    'environmental': [
        {'id': 'carbon', 'name': 'Carbon Footprint (LCA)', 'description': 'GHG emissions including Scope 1, 2, and 3 with LCA methodology'},
        {'id': 'material', 'name': 'Material Footprint', 'description': 'Raw material consumption assessment'},
        {'id': 'water', 'name': 'Water Footprint', 'description': 'Water consumption and quality metrics'},
        {'id': 'waste', 'name': 'Waste Management', 'description': 'Solid and hazardous waste generation and recycling'},
        {'id': 'air', 'name': 'Air Quality', 'description': 'Air pollutant concentrations vs WHO limits'},
        {'id': 'esv', 'name': 'Ecosystem Service Value', 'description': 'Monetary valuation of ecosystem services'},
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
    """Landing page with indicator selection"""
    return render_template('index.html', indicators=INDICATORS)

@app.route('/input', methods=['POST'])
def input_page():
    """Input data page for selected indicators"""
    selected = {
        'economic': request.form.getlist('economic'),
        'social': request.form.getlist('social'),
        'environmental': request.form.getlist('environmental')
    }
    session['selected_indicators'] = selected

    # Get full indicator details for selected ones
    selected_details = {
        'economic': [i for i in INDICATORS['economic'] if i['id'] in selected['economic']],
        'social': [i for i in INDICATORS['social'] if i['id'] in selected['social']],
        'environmental': [i for i in INDICATORS['environmental'] if i['id'] in selected['environmental']]
    }

    return render_template('input.html',
                         selected=selected_details,
                         lca_factors=LCA_EMISSION_FACTORS)

@app.route('/calculate', methods=['POST'])
def calculate():
    """Calculate all indicators and show results"""
    data = request.form.to_dict()
    selected = session.get('selected_indicators', {})

    results = []

    # Economic calculations
    if 'roi' in selected.get('economic', []):
        results.append(calculate_roi(data))
    if 'bcr_npv' in selected.get('economic', []):
        results.append(calculate_bcr_npv(data))
    if 'tax' in selected.get('economic', []):
        results.append(calculate_tax(data))
    if 'trade_balance' in selected.get('economic', []):
        results.append(calculate_trade_balance(data))
    if 'surplus' in selected.get('economic', []):
        results.append(calculate_surplus(data))

    # Social calculations
    if 'ltifr' in selected.get('social', []):
        results.append(calculate_ltifr(data))
    if 'gender' in selected.get('social', []):
        results.append(calculate_gender(data))
    if 'services' in selected.get('social', []):
        results.append(calculate_services(data))
    if 'labor' in selected.get('social', []):
        results.append(calculate_labor(data))

    # Environmental calculations
    if 'carbon' in selected.get('environmental', []):
        results.append(calculate_carbon_lca(data))
    if 'material' in selected.get('environmental', []):
        results.append(calculate_material(data))
    if 'water' in selected.get('environmental', []):
        results.append(calculate_water(data))
    if 'waste' in selected.get('environmental', []):
        results.append(calculate_waste(data))
    if 'air' in selected.get('environmental', []):
        results.append(calculate_air(data))
    if 'esv' in selected.get('environmental', []):
        results.append(calculate_esv(data))
    if 'energy' in selected.get('environmental', []):
        results.append(calculate_energy(data))

    session['results'] = results
    return render_template('results.html', results=results)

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
    Includes Scope 1, 2, and 3 emissions
    """
    # Scope 1: Direct emissions from fuel combustion
    diesel = get_float(data, 'diesel_liters') * LCA_EMISSION_FACTORS['diesel']
    petrol = get_float(data, 'petrol_liters') * LCA_EMISSION_FACTORS['petrol']
    lpg = get_float(data, 'lpg_liters') * LCA_EMISSION_FACTORS['lpg']
    natural_gas = get_float(data, 'natural_gas_m3') * LCA_EMISSION_FACTORS['natural_gas']
    scope1 = diesel + petrol + lpg + natural_gas

    # Scope 2: Indirect emissions from purchased electricity
    electricity = get_float(data, 'electricity_kwh')
    grid_type = data.get('grid_type', 'electricity_grid_avg')
    electricity_factor = LCA_EMISSION_FACTORS.get(grid_type, LCA_EMISSION_FACTORS['electricity_grid_avg'])
    scope2 = electricity * electricity_factor

    # Scope 3: Other indirect emissions
    # Materials
    steel = get_float(data, 'steel_kg') * LCA_EMISSION_FACTORS['steel']
    aluminum = get_float(data, 'aluminum_kg') * LCA_EMISSION_FACTORS['aluminum']
    plastic = get_float(data, 'plastic_kg') * LCA_EMISSION_FACTORS['plastic_pe']
    cement = get_float(data, 'cement_kg') * LCA_EMISSION_FACTORS['cement']
    materials_emissions = steel + aluminum + plastic + cement

    # Transport
    road_tkm = get_float(data, 'transport_road_tkm') * LCA_EMISSION_FACTORS['transport_road']
    rail_tkm = get_float(data, 'transport_rail_tkm') * LCA_EMISSION_FACTORS['transport_rail']
    sea_tkm = get_float(data, 'transport_sea_tkm') * LCA_EMISSION_FACTORS['transport_sea']
    air_tkm = get_float(data, 'transport_air_tkm') * LCA_EMISSION_FACTORS['transport_air']
    transport_emissions = road_tkm + rail_tkm + sea_tkm + air_tkm

    # Waste
    waste_landfill = get_float(data, 'waste_landfill_kg') * LCA_EMISSION_FACTORS['waste_landfill']
    waste_incineration = get_float(data, 'waste_incineration_kg') * LCA_EMISSION_FACTORS['waste_incineration']
    waste_recycled = get_float(data, 'waste_recycled_kg') * LCA_EMISSION_FACTORS['waste_recycled']
    waste_emissions = waste_landfill + waste_incineration + waste_recycled

    # Water
    water_supply = get_float(data, 'water_m3') * LCA_EMISSION_FACTORS['water_supply']
    wastewater = get_float(data, 'wastewater_m3') * LCA_EMISSION_FACTORS['wastewater_treatment']
    water_emissions = water_supply + wastewater

    scope3 = materials_emissions + transport_emissions + waste_emissions + water_emissions

    # Total
    total = scope1 + scope2 + scope3
    total_tonnes = total / 1000  # Convert to tonnes

    return {
        'name': 'Carbon Footprint (LCA)',
        'category': 'Environmental',
        'value': f'{total_tonnes:.2f} tonnes CO2e',
        'details': {
            'Scope 1 (Direct)': f'{scope1:.2f} kg CO2e',
            'Scope 2 (Electricity)': f'{scope2:.2f} kg CO2e',
            'Scope 3 (Indirect)': f'{scope3:.2f} kg CO2e',
            'Materials': f'{materials_emissions:.2f} kg CO2e',
            'Transport': f'{transport_emissions:.2f} kg CO2e',
            'Waste': f'{waste_emissions:.2f} kg CO2e',
            'Water': f'{water_emissions:.2f} kg CO2e'
        }
    }

def calculate_material(data):
    """Calculate Material Footprint"""
    biomass = get_float(data, 'biomass_tonnes')
    fossil = get_float(data, 'fossil_tonnes')
    metal = get_float(data, 'metal_tonnes')
    minerals = get_float(data, 'minerals_tonnes')

    total = biomass + fossil + metal + minerals

    return {
        'name': 'Material Footprint',
        'category': 'Environmental',
        'value': f'{total:,.2f} tonnes',
        'details': {
            'Biomass': f'{biomass:,.2f} tonnes',
            'Fossil Fuels': f'{fossil:,.2f} tonnes',
            'Metal Ores': f'{metal:,.2f} tonnes',
            'Non-metallic Minerals': f'{minerals:,.2f} tonnes'
        }
    }

def calculate_water(data):
    """Calculate Water Footprint"""
    blue = get_float(data, 'blue_water')
    green = get_float(data, 'green_water')
    grey = get_float(data, 'grey_water')
    stress_index = get_float(data, 'stress_index', 1)
    bod = get_float(data, 'bod_level')

    total = (blue + green + grey) * stress_index
    bod_status = 'Good' if bod < 30 else ('Moderate' if bod < 60 else 'Poor')

    return {
        'name': 'Water Footprint',
        'category': 'Environmental',
        'value': f'{total:,.2f} m3 (BOD: {bod_status})',
        'details': {
            'Blue Water': f'{blue:,.2f} m3',
            'Green Water': f'{green:,.2f} m3',
            'Grey Water': f'{grey:,.2f} m3',
            'Water Stress Index': f'{stress_index:.2f}',
            'BOD Level': f'{bod:.2f} mg/L'
        }
    }

def calculate_waste(data):
    """Calculate Waste Management metrics"""
    solid_gen = get_float(data, 'solid_generated')
    solid_rec = get_float(data, 'solid_recycled')
    haz_gen = get_float(data, 'hazardous_generated')
    haz_rec = get_float(data, 'hazardous_recycled')

    solid_net = solid_gen - solid_rec
    haz_net = haz_gen - haz_rec
    recycling_rate = ((solid_rec + haz_rec) / (solid_gen + haz_gen) * 100) if (solid_gen + haz_gen) else 0

    return {
        'name': 'Waste Management',
        'category': 'Environmental',
        'value': f'Net: {solid_net + haz_net:,.2f} tonnes, Recycling: {recycling_rate:.1f}%',
        'details': {
            'Solid Waste Generated': f'{solid_gen:,.2f} tonnes',
            'Solid Waste Recycled': f'{solid_rec:,.2f} tonnes',
            'Hazardous Waste Generated': f'{haz_gen:,.2f} tonnes',
            'Hazardous Waste Recycled': f'{haz_rec:,.2f} tonnes'
        }
    }

def calculate_air(data):
    """Calculate Air Quality metrics"""
    nox = get_float(data, 'nox')
    so2 = get_float(data, 'so2')
    pm25 = get_float(data, 'pm25')

    # WHO limits
    who_limits = {'NOx': 40, 'SO2': 20, 'PM2.5': 15}

    nox_status = 'Within limit' if nox <= who_limits['NOx'] else 'Exceeds limit'
    so2_status = 'Within limit' if so2 <= who_limits['SO2'] else 'Exceeds limit'
    pm25_status = 'Within limit' if pm25 <= who_limits['PM2.5'] else 'Exceeds limit'

    return {
        'name': 'Air Quality',
        'category': 'Environmental',
        'value': f'NOx: {nox_status}, SO2: {so2_status}, PM2.5: {pm25_status}',
        'details': {
            'NOx': f'{nox:.2f} ug/m3 (limit: {who_limits["NOx"]})',
            'SO2': f'{so2:.2f} ug/m3 (limit: {who_limits["SO2"]})',
            'PM2.5': f'{pm25:.2f} ug/m3 (limit: {who_limits["PM2.5"]})'
        }
    }

def calculate_esv(data):
    """Calculate Ecosystem Service Value"""
    forest_area = get_float(data, 'forest_area')
    forest_value = get_float(data, 'forest_value', 5000)  # $/hectare
    wetland_area = get_float(data, 'wetland_area')
    wetland_value = get_float(data, 'wetland_value', 15000)
    grassland_area = get_float(data, 'grassland_area')
    grassland_value = get_float(data, 'grassland_value', 2000)

    total_esv = (forest_area * forest_value) + (wetland_area * wetland_value) + (grassland_area * grassland_value)

    return {
        'name': 'Ecosystem Service Value',
        'category': 'Environmental',
        'value': f'${total_esv:,.2f}',
        'details': {
            'Forest': f'{forest_area:.2f} ha x ${forest_value}/ha',
            'Wetland': f'{wetland_area:.2f} ha x ${wetland_value}/ha',
            'Grassland': f'{grassland_area:.2f} ha x ${grassland_value}/ha'
        }
    }

def calculate_energy(data):
    """Calculate Energy Efficiency metrics"""
    energy_input = get_float(data, 'energy_input')
    energy_output = get_float(data, 'energy_output')
    production_units = get_float(data, 'production_units', 1)
    renewable_pct = get_float(data, 'renewable_pct')

    efficiency = (energy_output / energy_input * 100) if energy_input else 0
    intensity = energy_input / production_units if production_units else 0

    return {
        'name': 'Energy Efficiency',
        'category': 'Environmental',
        'value': f'Efficiency: {efficiency:.1f}%, Intensity: {intensity:.2f} kWh/unit',
        'details': {
            'Energy Input': f'{energy_input:,.2f} kWh',
            'Energy Output': f'{energy_output:,.2f} kWh',
            'Production Units': f'{production_units:,.0f}',
            'Renewable %': f'{renewable_pct:.1f}%'
        }
    }

# =============================================================================
# RUN APPLICATION
# =============================================================================

if __name__ == '__main__':
    app.run(debug=True, port=5000)
