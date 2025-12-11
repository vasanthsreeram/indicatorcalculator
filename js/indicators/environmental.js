// Environmental Indicators Module

const EnvironmentalIndicators = {
    // Get HTML for input forms
    getInputHTML(indicatorId) {
        switch (indicatorId) {
            case 'carbon':
                return this.getCarbonInputHTML();
            case 'material':
                return this.getMaterialInputHTML();
            case 'water':
                return this.getWaterInputHTML();
            case 'waste':
                return this.getWasteInputHTML();
            case 'air':
                return this.getAirInputHTML();
            case 'esv':
                return this.getESVInputHTML();
            case 'energy':
                return this.getEnergyInputHTML();
            default:
                return '';
        }
    },

    // Calculate indicator
    calculate(indicatorId) {
        switch (indicatorId) {
            case 'carbon':
                return this.calculateCarbon();
            case 'material':
                return this.calculateMaterial();
            case 'water':
                return this.calculateWater();
            case 'waste':
                return this.calculateWaste();
            case 'air':
                return this.calculateAir();
            case 'esv':
                return this.calculateESV();
            case 'energy':
                return this.calculateEnergy();
            default:
                return null;
        }
    },

    // Carbon Footprint (Scope 1, 2, 3)
    getCarbonInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">10. Carbon Footprint (Scope 1, 2, 3)</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: CO2e = Σ(Activity Data × Emission Factor)</p>

                <!-- Scope 1: Direct Emissions -->
                <div class="mb-6">
                    <h4 class="font-medium text-gray-700 mb-3 flex items-center">
                        <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm mr-2">Scope 1</span>
                        Direct Emissions (Fuel Combustion)
                    </h4>
                    <div class="space-y-3">
                        ${this.generateFuelRow(1)}
                        ${this.generateFuelRow(2)}
                        ${this.generateFuelRow(3)}
                    </div>
                </div>

                <!-- Scope 2: Indirect Emissions (Electricity) -->
                <div class="mb-6">
                    <h4 class="font-medium text-gray-700 mb-3 flex items-center">
                        <span class="bg-green-100 text-green-800 px-2 py-1 rounded text-sm mr-2">Scope 2</span>
                        Indirect Emissions (Purchased Electricity)
                    </h4>
                    <div class="grid md:grid-cols-3 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Country/Grid</label>
                            <select id="grid_region" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                                <option value="0.408">Singapore (0.408 kgCO2e/kWh)</option>
                                <option value="0.709">India (0.709 kgCO2e/kWh)</option>
                                <option value="0.582">China (0.582 kgCO2e/kWh)</option>
                                <option value="0.459">Japan (0.459 kgCO2e/kWh)</option>
                                <option value="0.373">USA (0.373 kgCO2e/kWh)</option>
                                <option value="0.207">UK (0.207 kgCO2e/kWh)</option>
                                <option value="0.350">Germany (0.350 kgCO2e/kWh)</option>
                                <option value="0.052">France (0.052 kgCO2e/kWh)</option>
                                <option value="0.445">World Average (0.445 kgCO2e/kWh)</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Electricity Consumed (kWh)</label>
                            <input type="number" id="electricity_kwh" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter kWh">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Custom EF (kgCO2e/kWh)</label>
                            <input type="number" id="custom_grid_ef" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Optional">
                        </div>
                    </div>
                </div>

                <!-- Scope 3: Value Chain Emissions -->
                <div>
                    <h4 class="font-medium text-gray-700 mb-3 flex items-center">
                        <span class="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm mr-2">Scope 3</span>
                        Value Chain Emissions (Purchased Materials)
                    </h4>
                    <div class="space-y-3">
                        ${this.generateMaterialRow(1)}
                        ${this.generateMaterialRow(2)}
                        ${this.generateMaterialRow(3)}
                    </div>
                </div>
            </div>
        `;
    },

    generateFuelRow(num) {
        return `
            <div class="grid md:grid-cols-3 gap-4">
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Fuel Type ${num}</label>
                    <select id="fuel_type_${num}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                        <option value="">Select fuel type</option>
                        <option value="2.68">Diesel (2.68 kgCO2e/L)</option>
                        <option value="2.31">Petrol/Gasoline (2.31 kgCO2e/L)</option>
                        <option value="1.51">LPG (1.51 kgCO2e/L)</option>
                        <option value="2.02">Natural Gas (2.02 kgCO2e/m³)</option>
                        <option value="2.52">Kerosene (2.52 kgCO2e/L)</option>
                        <option value="3.15">Heavy Fuel Oil (3.15 kgCO2e/L)</option>
                        <option value="2.46">Biodiesel B20 (2.46 kgCO2e/L)</option>
                    </select>
                </div>
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Quantity (L or m³)</label>
                    <input type="number" id="fuel_qty_${num}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter quantity">
                </div>
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Custom EF (kgCO2e/unit)</label>
                    <input type="number" id="fuel_ef_${num}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Optional">
                </div>
            </div>
        `;
    },

    generateMaterialRow(num) {
        return `
            <div class="grid md:grid-cols-3 gap-4">
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Material Type ${num}</label>
                    <select id="material_type_${num}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                        <option value="">Select material</option>
                        <optgroup label="Metals">
                            <option value="1.82">Steel (1.82 kgCO2e/kg)</option>
                            <option value="8.10">Aluminum (8.10 kgCO2e/kg)</option>
                            <option value="2.50">Copper (2.50 kgCO2e/kg)</option>
                            <option value="0.50">Recycled Steel (0.50 kgCO2e/kg)</option>
                        </optgroup>
                        <optgroup label="Plastics">
                            <option value="1.90">PET Plastic (1.90 kgCO2e/kg)</option>
                            <option value="2.00">HDPE Plastic (2.00 kgCO2e/kg)</option>
                            <option value="2.20">PVC (2.20 kgCO2e/kg)</option>
                            <option value="3.40">Polystyrene (3.40 kgCO2e/kg)</option>
                        </optgroup>
                        <optgroup label="Construction">
                            <option value="0.93">Cement (0.93 kgCO2e/kg)</option>
                            <option value="0.12">Concrete (0.12 kgCO2e/kg)</option>
                            <option value="0.50">Timber (0.50 kgCO2e/kg)</option>
                            <option value="0.74">Glass (0.74 kgCO2e/kg)</option>
                        </optgroup>
                    </select>
                </div>
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Quantity (kg)</label>
                    <input type="number" id="material_qty_${num}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter quantity">
                </div>
                <div>
                    <label class="block text-sm text-gray-600 mb-1">Custom EF (kgCO2e/kg)</label>
                    <input type="number" id="material_ef_${num}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Optional">
                </div>
            </div>
        `;
    },

    calculateCarbon() {
        let totalEmissions = 0;

        // Scope 1: Fuel emissions
        for (let i = 1; i <= 3; i++) {
            const fuelType = document.getElementById(`fuel_type_${i}`)?.value || '0';
            const fuelQty = getVal(`fuel_qty_${i}`);
            const customEF = getVal(`fuel_ef_${i}`);
            const ef = customEF > 0 ? customEF : parseFloat(fuelType);
            totalEmissions += fuelQty * ef;
        }

        // Scope 2: Electricity emissions
        const gridEF = parseFloat(document.getElementById('grid_region')?.value || '0');
        const electricityKWh = getVal('electricity_kwh');
        const customGridEF = getVal('custom_grid_ef');
        const finalGridEF = customGridEF > 0 ? customGridEF : gridEF;
        totalEmissions += electricityKWh * finalGridEF;

        // Scope 3: Material emissions
        for (let i = 1; i <= 3; i++) {
            const materialType = document.getElementById(`material_type_${i}`)?.value || '0';
            const materialQty = getVal(`material_qty_${i}`);
            const customEF = getVal(`material_ef_${i}`);
            const ef = customEF > 0 ? customEF : parseFloat(materialType);
            totalEmissions += materialQty * ef;
        }

        return { name: 'Carbon Footprint', value: formatNumber(totalEmissions) + ' kgCO2e', category: 'Environment' };
    },

    // Material Footprint
    getMaterialInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">11. Material Footprint</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: MF = Σ(Raw Material Consumption) in tonnes</p>
                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Biomass (tonnes)</label>
                        <input type="number" id="biomass" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Fossil Fuels (tonnes)</label>
                        <input type="number" id="fossil_fuels" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Metal Ores (tonnes)</label>
                        <input type="number" id="metal_ores" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Non-metallic Minerals (tonnes)</label>
                        <input type="number" id="minerals" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                    </div>
                </div>
            </div>
        `;
    },

    calculateMaterial() {
        const total = getVal('biomass') + getVal('fossil_fuels') + getVal('metal_ores') + getVal('minerals');
        return { name: 'Material Footprint', value: formatNumber(total) + ' tonnes', category: 'Environment' };
    },

    // Water Footprint / Quality
    getWaterInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">12. Water Footprint / Quality</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: WF = (Blue + Green + Grey Water) × Water Stress Index</p>
                <div class="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Blue Water (m³)</label>
                        <input type="number" id="blue_water" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Surface/Ground">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Green Water (m³)</label>
                        <input type="number" id="green_water" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Rainwater">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Grey Water (m³)</label>
                        <input type="number" id="grey_water" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Polluted">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Water Stress Index</label>
                        <select id="water_stress" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                            <option value="0.1">Low (0.1)</option>
                            <option value="0.3">Low-Medium (0.3)</option>
                            <option value="0.5">Medium (0.5)</option>
                            <option value="0.7">Medium-High (0.7)</option>
                            <option value="1.0">High (1.0)</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">BOD Level (mg/L)</label>
                        <input type="number" id="bod_level" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Standard: 30">
                    </div>
                </div>
            </div>
        `;
    },

    calculateWater() {
        const blueWater = getVal('blue_water');
        const greenWater = getVal('green_water');
        const greyWater = getVal('grey_water');
        const stressIndex = parseFloat(document.getElementById('water_stress')?.value || '0.5');
        const bodLevel = getVal('bod_level');

        const totalWater = (blueWater + greenWater + greyWater) * stressIndex;
        const bodStandard = 30; // mg/L
        const qualityStatus = bodLevel > bodStandard ? 'Exceeds' : 'Compliant';

        return { name: 'Water Footprint', value: `${formatNumber(totalWater)} m³, BOD: ${formatNumber(bodLevel)} mg/L (${qualityStatus})`, category: 'Environment' };
    },

    // Solid / Hazardous Waste
    getWasteInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">13. Solid / Hazardous Waste</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: Total Waste = Generated - Recycled - Reused</p>
                <div class="grid md:grid-cols-2 gap-6">
                    <div class="p-4 bg-gray-50 rounded-lg">
                        <h4 class="font-medium text-gray-700 mb-3">Solid Waste</h4>
                        <div class="space-y-3">
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Generated (tonnes)</label>
                                <input type="number" id="solid_generated" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                            </div>
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Recycled (tonnes)</label>
                                <input type="number" id="solid_recycled" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                            </div>
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Reused (tonnes)</label>
                                <input type="number" id="solid_reused" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                            </div>
                        </div>
                    </div>
                    <div class="p-4 bg-red-50 rounded-lg">
                        <h4 class="font-medium text-gray-700 mb-3">Hazardous Waste</h4>
                        <div class="space-y-3">
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Generated (tonnes)</label>
                                <input type="number" id="hazard_generated" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                            </div>
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Properly Disposed (tonnes)</label>
                                <input type="number" id="hazard_disposed" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                            </div>
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Treated (tonnes)</label>
                                <input type="number" id="hazard_treated" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    calculateWaste() {
        const solidGen = getVal('solid_generated');
        const solidRec = getVal('solid_recycled');
        const solidReu = getVal('solid_reused');
        const solidNet = solidGen - solidRec - solidReu;
        const solidRecRate = solidGen > 0 ? ((solidRec + solidReu) / solidGen) * 100 : 0;

        const hazardGen = getVal('hazard_generated');
        const hazardDisp = getVal('hazard_disposed');
        const hazardTreat = getVal('hazard_treated');
        const hazardNet = hazardGen - hazardDisp - hazardTreat;

        return { name: 'Waste Generated', value: `Solid: ${formatNumber(solidNet)} t (${formatNumber(solidRecRate)}% recycled), Hazardous: ${formatNumber(hazardNet)} t`, category: 'Environment' };
    },

    // Air Quality
    getAirInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">14. Air Quality (NOx, SO2, PM)</h3>
                <p class="text-sm text-gray-500 mb-4">WHO Air Quality Guidelines: NOx < 40 µg/m³, SO2 < 20 µg/m³, PM2.5 < 15 µg/m³</p>
                <div class="grid md:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">NOx Concentration</label>
                        <div class="relative">
                            <input type="number" id="nox_level" class="w-full pl-4 pr-16 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter value">
                            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">µg/m³</span>
                        </div>
                        <p class="text-xs text-gray-500 mt-1">WHO limit: 40 µg/m³</p>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">SO2 Concentration</label>
                        <div class="relative">
                            <input type="number" id="so2_level" class="w-full pl-4 pr-16 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter value">
                            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">µg/m³</span>
                        </div>
                        <p class="text-xs text-gray-500 mt-1">WHO limit: 20 µg/m³</p>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">PM2.5 Concentration</label>
                        <div class="relative">
                            <input type="number" id="pm25_level" class="w-full pl-4 pr-16 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter value">
                            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">µg/m³</span>
                        </div>
                        <p class="text-xs text-gray-500 mt-1">WHO limit: 15 µg/m³</p>
                    </div>
                </div>
            </div>
        `;
    },

    calculateAir() {
        const nox = getVal('nox_level');
        const so2 = getVal('so2_level');
        const pm25 = getVal('pm25_level');

        const noxStatus = nox > 40 ? 'Exceeds' : 'Compliant';
        const so2Status = so2 > 20 ? 'Exceeds' : 'Compliant';
        const pm25Status = pm25 > 15 ? 'Exceeds' : 'Compliant';

        const violations = (nox > 40 ? 1 : 0) + (so2 > 20 ? 1 : 0) + (pm25 > 15 ? 1 : 0);
        const overallStatus = violations > 0 ? `${violations} violation(s)` : 'All Compliant';

        return { name: 'Air Quality', value: `NOx: ${formatNumber(nox)} (${noxStatus}), SO2: ${formatNumber(so2)} (${so2Status}), PM2.5: ${formatNumber(pm25)} (${pm25Status}) - ${overallStatus}`, category: 'Environment' };
    },

    // Ecosystem Service Value
    getESVInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">15. Ecosystem Service Value (ESV)</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: ESV = Σ(Area × Unit Value per hectare)</p>
                <div class="grid md:grid-cols-2 gap-4">
                    <div class="p-4 bg-green-50 rounded-lg">
                        <h4 class="font-medium text-gray-700 mb-3">Ecosystem Type & Area</h4>
                        <div class="space-y-3">
                            <div class="grid grid-cols-2 gap-2">
                                <div>
                                    <label class="block text-sm text-gray-600 mb-1">Forest (ha)</label>
                                    <input type="number" id="forest_area" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                                </div>
                                <div>
                                    <p class="text-xs text-gray-500 mb-1">Value: $1,350/ha/yr</p>
                                    <p class="text-sm font-medium text-green-700 mt-3">Carbon, biodiversity</p>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 gap-2">
                                <div>
                                    <label class="block text-sm text-gray-600 mb-1">Wetland (ha)</label>
                                    <input type="number" id="wetland_area" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                                </div>
                                <div>
                                    <p class="text-xs text-gray-500 mb-1">Value: $5,500/ha/yr</p>
                                    <p class="text-sm font-medium text-green-700 mt-3">Water filtration</p>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 gap-2">
                                <div>
                                    <label class="block text-sm text-gray-600 mb-1">Grassland (ha)</label>
                                    <input type="number" id="grassland_area" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                                </div>
                                <div>
                                    <p class="text-xs text-gray-500 mb-1">Value: $2,500/ha/yr</p>
                                    <p class="text-sm font-medium text-green-700 mt-3">Soil conservation</p>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 gap-2">
                                <div>
                                    <label class="block text-sm text-gray-600 mb-1">Cropland (ha)</label>
                                    <input type="number" id="cropland_area" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                                </div>
                                <div>
                                    <p class="text-xs text-gray-500 mb-1">Value: $500/ha/yr</p>
                                    <p class="text-sm font-medium text-green-700 mt-3">Food production</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="p-4 bg-blue-50 rounded-lg">
                        <h4 class="font-medium text-gray-700 mb-3">Project Impact</h4>
                        <div class="space-y-3">
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Land Converted (ha)</label>
                                <input type="number" id="land_converted" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                            </div>
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Land Restored (ha)</label>
                                <input type="number" id="land_restored" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                            </div>
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Avg ESV Lost ($/ha/yr)</label>
                                <div class="relative">
                                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                                    <input type="number" id="esv_lost" class="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                                </div>
                            </div>
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Avg ESV Gained ($/ha/yr)</label>
                                <div class="relative">
                                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                                    <input type="number" id="esv_gained" class="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    calculateESV() {
        const forestESV = getVal('forest_area') * 1350;
        const wetlandESV = getVal('wetland_area') * 5500;
        const grasslandESV = getVal('grassland_area') * 2500;
        const croplandESV = getVal('cropland_area') * 500;

        const totalBaseESV = forestESV + wetlandESV + grasslandESV + croplandESV;

        const landConverted = getVal('land_converted');
        const landRestored = getVal('land_restored');
        const esvLost = getVal('esv_lost');
        const esvGained = getVal('esv_gained');

        const netESVChange = (landRestored * esvGained) - (landConverted * esvLost);
        const finalESV = totalBaseESV + netESVChange;

        return { name: 'Ecosystem Service Value', value: `$${formatNumber(finalESV)}/yr (Net change: $${formatNumber(netESVChange)}/yr)`, category: 'Environment' };
    },

    // Energy Efficiency
    getEnergyInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">16. Energy Efficiency</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: Energy Intensity = Total Energy Consumed / Output (kWh/unit)</p>
                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Total Energy Input (kWh)</label>
                        <input type="number" id="energy_input" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter total kWh">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Useful Energy Output (kWh)</label>
                        <input type="number" id="energy_output" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter output kWh">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Production Output (units)</label>
                        <input type="number" id="production_output" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Units produced">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Renewable Energy (kWh)</label>
                        <input type="number" id="renewable_energy" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="From renewables">
                    </div>
                </div>
            </div>
        `;
    },

    calculateEnergy() {
        const energyInput = getVal('energy_input');
        const energyOutput = getVal('energy_output');
        const productionOutput = getVal('production_output');
        const renewableEnergy = getVal('renewable_energy');

        const efficiency = energyInput > 0 ? (energyOutput / energyInput) * 100 : 0;
        const intensity = productionOutput > 0 ? energyInput / productionOutput : 0;
        const renewablePercent = energyInput > 0 ? (renewableEnergy / energyInput) * 100 : 0;

        return { name: 'Energy Efficiency', value: `Efficiency: ${formatNumber(efficiency)}%, Intensity: ${formatNumber(intensity)} kWh/unit, Renewable: ${formatNumber(renewablePercent)}%`, category: 'Environment' };
    }
};
