// Economic Indicators Module

const EconomicIndicators = {
    // Get HTML for input forms
    getInputHTML(indicatorId) {
        switch (indicatorId) {
            case 'roi':
                return this.getROIInputHTML();
            case 'bcr':
                return this.getBCRInputHTML();
            case 'tax':
                return this.getTaxInputHTML();
            case 'trade':
                return this.getTradeInputHTML();
            case 'surplus':
                return this.getSurplusInputHTML();
            default:
                return '';
        }
    },

    // Calculate indicator
    calculate(indicatorId) {
        switch (indicatorId) {
            case 'roi':
                return this.calculateROI();
            case 'bcr':
                return this.calculateBCR();
            case 'tax':
                return this.calculateTax();
            case 'trade':
                return this.calculateTrade();
            case 'surplus':
                return this.calculateSurplus();
            default:
                return null;
        }
    },

    // ROI
    getROIInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">1. Profitability / ROI</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: (Net Income / Total Investment) × 100</p>
                <div class="grid md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Net Income (Profit)</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="net_income" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter net income">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Total Capital Investment</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="total_investment" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter total investment">
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    calculateROI() {
        const netIncome = getVal('net_income');
        const totalInvestment = getVal('total_investment');
        const roi = totalInvestment > 0 ? (netIncome / totalInvestment) * 100 : 0;
        return { name: 'Profitability / ROI', value: formatNumber(roi) + '%', category: 'Economic' };
    },

    // BCR / NPV
    getBCRInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">2. Cost-Benefit Ratio (BCR) / NPV</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: BCR = Σ[Bt/(1+r)^t] / Σ[Ct/(1+r)^t]</p>
                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Total Benefits (Bt)</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="total_benefits" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Total benefits">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Total Costs (Ct)</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="total_costs" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Total costs">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Discount Rate (r)</label>
                        <div class="relative">
                            <input type="number" id="discount_rate" class="w-full pl-4 pr-8 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="e.g., 5" value="5">
                            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">%</span>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Time Period (years)</label>
                        <input type="number" id="time_period" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="e.g., 5" value="1">
                    </div>
                </div>
            </div>
        `;
    },

    calculateBCR() {
        const benefits = getVal('total_benefits');
        const costs = getVal('total_costs');
        const rate = getVal('discount_rate') / 100;
        const years = getVal('time_period');

        let pvBenefits = 0, pvCosts = 0;
        for (let t = 1; t <= years; t++) {
            pvBenefits += benefits / Math.pow(1 + rate, t);
            pvCosts += costs / Math.pow(1 + rate, t);
        }

        const bcr = pvCosts > 0 ? pvBenefits / pvCosts : 0;
        const npv = pvBenefits - pvCosts;

        return { name: 'BCR / NPV', value: `BCR: ${formatNumber(bcr)}, NPV: $${formatNumber(npv)}`, category: 'Economic' };
    },

    // Tax Contribution
    getTaxInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">3. Tax Contribution / Government Revenue</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: Total Tax = Σ(Income Tax + VAT + Duties + Fuel Taxes)</p>
                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Income Tax</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="income_tax" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">VAT</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="vat" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Duties</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="duties" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Fuel Taxes</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="fuel_taxes" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="0">
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    calculateTax() {
        const total = getVal('income_tax') + getVal('vat') + getVal('duties') + getVal('fuel_taxes');
        return { name: 'Tax Contribution', value: '$' + formatNumber(total), category: 'Economic' };
    },

    // Trade Balance
    getTradeInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">4. Trade Balance Change</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: ΔTrade Balance = Value of Exports - Value of Imported Inputs</p>
                <div class="grid md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Export Sales Value</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="export_value" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter export value">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Imported Inputs Value</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="import_value" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter import value">
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    calculateTrade() {
        const balance = getVal('export_value') - getVal('import_value');
        return { name: 'Trade Balance Change', value: '$' + formatNumber(balance), category: 'Economic' };
    },

    // Producer/Consumer Surplus
    getSurplusInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">5. Producer / Consumer Surplus</h3>
                <p class="text-sm text-gray-500 mb-4">Simplified Formula: Surplus = (Willingness to Pay - Market Price) × Quantity × % Customers Willing</p>
                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Current Market Price</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="market_price" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Current price">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Target/WTP Price</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="wtp_price" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Willingness to pay">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Quantity Sold</label>
                        <input type="number" id="quantity_sold" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Units sold">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">% Customers Willing</label>
                        <div class="relative">
                            <input type="number" id="pct_willing" class="w-full pl-4 pr-8 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="e.g., 70" value="100">
                            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">%</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    calculateSurplus() {
        const marketPrice = getVal('market_price');
        const wtpPrice = getVal('wtp_price');
        const quantity = getVal('quantity_sold');
        const pctWilling = getVal('pct_willing') / 100;

        const surplus = (wtpPrice - marketPrice) * quantity * pctWilling;
        return { name: 'Consumer Surplus', value: '$' + formatNumber(surplus), category: 'Economic' };
    }
};
