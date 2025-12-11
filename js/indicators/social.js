// Social Indicators Module

const SocialIndicators = {
    // Get HTML for input forms
    getInputHTML(indicatorId) {
        switch (indicatorId) {
            case 'ltifr':
                return this.getLTIFRInputHTML();
            case 'gender':
                return this.getGenderInputHTML();
            case 'access':
                return this.getAccessInputHTML();
            case 'labor':
                return this.getLaborInputHTML();
            default:
                return '';
        }
    },

    // Calculate indicator
    calculate(indicatorId) {
        switch (indicatorId) {
            case 'ltifr':
                return this.calculateLTIFR();
            case 'gender':
                return this.calculateGender();
            case 'access':
                return this.calculateAccess();
            case 'labor':
                return this.calculateLabor();
            default:
                return null;
        }
    },

    // LTIFR - Occupational Health
    getLTIFRInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">6. Occupational Health (LTIFR)</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: LTIFR = (Number of Injuries / Total Hours Worked) × 1,000,000</p>
                <div class="grid md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Number of Injuries/Diseases</label>
                        <input type="number" id="num_injuries" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter count">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Total Hours Worked</label>
                        <input type="number" id="total_hours" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Enter total hours">
                    </div>
                </div>
            </div>
        `;
    },

    calculateLTIFR() {
        const injuries = getVal('num_injuries');
        const hours = getVal('total_hours');
        const ltifr = hours > 0 ? (injuries / hours) * 1000000 : 0;
        return { name: 'LTIFR', value: formatNumber(ltifr) + ' per million hours', category: 'Social' };
    },

    // Gender Inequality Index
    getGenderInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">7. Gender Inequality Index (GII)</h3>
                <p class="text-sm text-gray-500 mb-4">Simplified: Gender Pay Gap = (Male Avg Wage - Female Avg Wage) / Male Avg Wage × 100</p>
                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Male Employees</label>
                        <input type="number" id="male_count" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Count">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Female Employees</label>
                        <input type="number" id="female_count" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Count">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Avg Male Wage</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="male_wage" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Avg wage">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Avg Female Wage</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input type="number" id="female_wage" class="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Avg wage">
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    calculateGender() {
        const male = getVal('male_count');
        const female = getVal('female_count');
        const maleWage = getVal('male_wage');
        const femaleWage = getVal('female_wage');

        const ratio = male > 0 ? (female / male).toFixed(2) : 0;
        const payGap = maleWage > 0 ? ((maleWage - femaleWage) / maleWage) * 100 : 0;

        return { name: 'Gender Inequality', value: `Ratio: ${ratio}:1, Gap: ${formatNumber(payGap)}%`, category: 'Social' };
    },

    // Access to Services
    getAccessInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">8. Access to Services (Water/Electricity)</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: Access Rate = (Connected / Total) × 100</p>
                <div class="grid md:grid-cols-2 gap-4">
                    <div class="p-4 bg-gray-50 rounded-lg">
                        <h4 class="font-medium text-gray-700 mb-3">Water Access</h4>
                        <div class="space-y-3">
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Workers with Water Access</label>
                                <input type="number" id="water_access" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Count">
                            </div>
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Total Workers</label>
                                <input type="number" id="total_workers_water" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Total">
                            </div>
                        </div>
                    </div>
                    <div class="p-4 bg-gray-50 rounded-lg">
                        <h4 class="font-medium text-gray-700 mb-3">Electricity Access</h4>
                        <div class="space-y-3">
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Workers with Electricity Access</label>
                                <input type="number" id="elec_access" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Count">
                            </div>
                            <div>
                                <label class="block text-sm text-gray-600 mb-1">Total Workers</label>
                                <input type="number" id="total_workers_elec" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Total">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    calculateAccess() {
        const waterAccess = getVal('water_access');
        const totalWater = getVal('total_workers_water');
        const elecAccess = getVal('elec_access');
        const totalElec = getVal('total_workers_elec');

        const waterRate = totalWater > 0 ? (waterAccess / totalWater) * 100 : 0;
        const elecRate = totalElec > 0 ? (elecAccess / totalElec) * 100 : 0;

        return { name: 'Access to Services', value: `Water: ${formatNumber(waterRate)}%, Elec: ${formatNumber(elecRate)}%`, category: 'Social' };
    },

    // Human Rights / Labor Standards
    getLaborInputHTML() {
        return `
            <div class="indicator-section bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">9. Human Rights / Labor Standards</h3>
                <p class="text-sm text-gray-500 mb-4">Formula: Compliance Score = Count of Verified Violations</p>
                <div class="grid md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Audit Non-compliances</label>
                        <input type="number" id="non_compliances" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Number of issues">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Grievances Filed</label>
                        <input type="number" id="grievances" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="Number of grievances">
                    </div>
                </div>
            </div>
        `;
    },

    calculateLabor() {
        const total = getVal('non_compliances') + getVal('grievances');
        return { name: 'Labor Standards Violations', value: total.toString(), category: 'Social' };
    }
};
