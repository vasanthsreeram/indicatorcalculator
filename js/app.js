// Impact Indicator Calculator - Main Application

// Application State
const AppState = {
    currentPage: 'selection',
    selectedIndicators: {
        economic: [],
        social: [],
        environmental: []
    },
    inputData: {},
    results: []
};

// Indicator Definitions
const INDICATORS = {
    economic: [
        { id: 'roi', name: 'Profitability / ROI', description: 'Return on Investment calculation' },
        { id: 'bcr', name: 'Cost-Benefit Ratio (BCR) / NPV', description: 'Net Present Value analysis' },
        { id: 'tax', name: 'Tax Contribution', description: 'Government revenue contribution' },
        { id: 'trade', name: 'Trade Balance Change', description: 'Export vs Import balance' },
        { id: 'surplus', name: 'Producer / Consumer Surplus', description: 'Economic welfare measure' }
    ],
    social: [
        { id: 'ltifr', name: 'Occupational Health (LTIFR)', description: 'Lost Time Injury Frequency Rate' },
        { id: 'gender', name: 'Gender Inequality Index', description: 'Gender pay gap and ratio' },
        { id: 'access', name: 'Access to Services', description: 'Water and electricity access rates' },
        { id: 'labor', name: 'Human Rights / Labor Standards', description: 'Compliance violations count' }
    ],
    environmental: [
        { id: 'carbon', name: 'Carbon Footprint (Scope 1, 2, 3)', description: 'GHG emissions in tonnes CO2e' },
        { id: 'material', name: 'Material Footprint', description: 'Raw material equivalent consumption' },
        { id: 'water', name: 'Water Footprint / Quality', description: 'Water consumption and effluent quality' },
        { id: 'waste', name: 'Solid / Hazardous Waste', description: 'Waste generation and recycling' },
        { id: 'air', name: 'Air Quality (NOx, SO2, PM)', description: 'Air pollutant concentrations' },
        { id: 'esv', name: 'Ecosystem Service Value', description: 'Land ecosystem valuation' },
        { id: 'energy', name: 'Energy Efficiency', description: 'Energy intensity per unit' }
    ]
};

// Navigation Functions
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.add('hidden');
    });

    // Show target page
    const targetPage = document.getElementById('page-' + pageId);
    if (targetPage) {
        targetPage.classList.remove('hidden');
    }

    // Update tabs
    document.querySelectorAll('[id^="tab-"]').forEach(tab => {
        tab.classList.remove('text-green-600', 'border-green-600');
        tab.classList.add('text-gray-500', 'border-transparent');
    });
    const activeTab = document.getElementById('tab-' + pageId);
    if (activeTab) {
        activeTab.classList.remove('text-gray-500', 'border-transparent');
        activeTab.classList.add('text-green-600', 'border-green-600');
    }

    // Update step indicators
    updateStepIndicators(pageId);

    // Update state
    AppState.currentPage = pageId;

    // Scroll to top
    window.scrollTo(0, 0);
}

function updateStepIndicators(currentPage) {
    const steps = ['selection', 'input', 'results'];
    const currentIndex = steps.indexOf(currentPage);

    steps.forEach((step, index) => {
        const stepEl = document.getElementById('step-' + step);
        const circleEl = stepEl?.querySelector('.step-circle');

        if (!stepEl || !circleEl) return;

        stepEl.classList.remove('completed');
        circleEl.classList.remove('active', 'completed', 'pending');

        if (index < currentIndex) {
            stepEl.classList.add('completed');
            circleEl.classList.add('completed');
        } else if (index === currentIndex) {
            circleEl.classList.add('active');
        } else {
            circleEl.classList.add('pending');
        }
    });
}

// Selection Page Functions
function toggleIndicator(category, indicatorId) {
    const index = AppState.selectedIndicators[category].indexOf(indicatorId);

    if (index === -1) {
        AppState.selectedIndicators[category].push(indicatorId);
    } else {
        AppState.selectedIndicators[category].splice(index, 1);
    }

    updateSelectionUI(category, indicatorId);
    updateSelectionCounts();
    updateInputDataButton();
}

function selectAllInCategory(category) {
    const allIds = INDICATORS[category].map(i => i.id);
    AppState.selectedIndicators[category] = [...allIds];

    allIds.forEach(id => updateSelectionUI(category, id));
    updateSelectionCounts();
    updateInputDataButton();
}

function clearCategory(category) {
    const previousIds = [...AppState.selectedIndicators[category]];
    AppState.selectedIndicators[category] = [];

    previousIds.forEach(id => updateSelectionUI(category, id));
    updateSelectionCounts();
    updateInputDataButton();
}

function updateSelectionUI(category, indicatorId) {
    const isSelected = AppState.selectedIndicators[category].includes(indicatorId);
    const itemEl = document.getElementById(`indicator-${category}-${indicatorId}`);
    const checkboxEl = document.getElementById(`checkbox-${category}-${indicatorId}`);

    if (itemEl) {
        itemEl.classList.toggle('selected', isSelected);
    }
    if (checkboxEl) {
        checkboxEl.checked = isSelected;
    }
}

function updateSelectionCounts() {
    ['economic', 'social', 'environmental'].forEach(category => {
        const count = AppState.selectedIndicators[category].length;
        const badgeEl = document.getElementById(`count-${category}`);
        if (badgeEl) {
            badgeEl.textContent = count;
            badgeEl.style.display = count > 0 ? 'flex' : 'none';
        }
    });
}

function updateInputDataButton() {
    const totalSelected = Object.values(AppState.selectedIndicators).flat().length;
    const btn = document.getElementById('btn-input-data');
    if (btn) {
        btn.disabled = totalSelected === 0;
        if (totalSelected === 0) {
            btn.classList.add('opacity-50', 'cursor-not-allowed', 'bg-gray-300', 'text-gray-500');
            btn.classList.remove('bg-green-600', 'text-white', 'hover:bg-green-700');
        } else {
            btn.classList.remove('opacity-50', 'cursor-not-allowed', 'bg-gray-300', 'text-gray-500');
            btn.classList.add('bg-green-600', 'text-white', 'hover:bg-green-700');
        }
    }
}

function getTotalSelectedCount() {
    return Object.values(AppState.selectedIndicators).flat().length;
}

// Input Page Functions
function goToInputPage() {
    if (getTotalSelectedCount() === 0) {
        alert('Please select at least one indicator');
        return;
    }

    // Generate input forms for selected indicators
    generateInputForms();
    showPage('input');
}

function generateInputForms() {
    const container = document.getElementById('input-forms-container');
    if (!container) return;

    container.innerHTML = '';

    // Generate Economic inputs
    if (AppState.selectedIndicators.economic.length > 0) {
        container.innerHTML += generateCategoryInputs('economic', 'Economic Indicators', 'primary');
    }

    // Generate Social inputs
    if (AppState.selectedIndicators.social.length > 0) {
        container.innerHTML += generateCategoryInputs('social', 'Social Indicators', 'primary');
    }

    // Generate Environmental inputs
    if (AppState.selectedIndicators.environmental.length > 0) {
        container.innerHTML += generateCategoryInputs('environmental', 'Environmental Indicators', 'primary');
    }

    // Attach event listeners
    attachInputListeners();
}

function generateCategoryInputs(category, title, color) {
    let html = `
        <div class="mb-8">
            <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <span class="w-3 h-3 bg-${color}-500 rounded-full mr-3"></span>
                ${title}
            </h2>
            <div class="grid gap-6">
    `;

    AppState.selectedIndicators[category].forEach(indicatorId => {
        html += getIndicatorInputHTML(category, indicatorId);
    });

    html += `
            </div>
        </div>
    `;

    return html;
}

function getIndicatorInputHTML(category, indicatorId) {
    // Import from indicator modules
    if (category === 'economic') {
        return EconomicIndicators.getInputHTML(indicatorId);
    } else if (category === 'social') {
        return SocialIndicators.getInputHTML(indicatorId);
    } else if (category === 'environmental') {
        return EnvironmentalIndicators.getInputHTML(indicatorId);
    }
    return '';
}

function attachInputListeners() {
    document.querySelectorAll('#input-forms-container input, #input-forms-container select').forEach(el => {
        el.addEventListener('change', saveInputData);
        el.addEventListener('input', saveInputData);
    });
}

function saveInputData(e) {
    if (e && e.target) {
        AppState.inputData[e.target.id] = e.target.value;
    }
}

// Results Page Functions
function goToResultsPage() {
    calculateAllResults();
    displayResults();
    showPage('results');
}

function calculateAllResults() {
    AppState.results = [];

    // Calculate Economic results
    AppState.selectedIndicators.economic.forEach(indicatorId => {
        const result = EconomicIndicators.calculate(indicatorId);
        if (result) AppState.results.push(result);
    });

    // Calculate Social results
    AppState.selectedIndicators.social.forEach(indicatorId => {
        const result = SocialIndicators.calculate(indicatorId);
        if (result) AppState.results.push(result);
    });

    // Calculate Environmental results
    AppState.selectedIndicators.environmental.forEach(indicatorId => {
        const result = EnvironmentalIndicators.calculate(indicatorId);
        if (result) AppState.results.push(result);
    });
}

function displayResults() {
    const tbody = document.getElementById('results-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    AppState.results.forEach(r => {
        const isComplete = !r.value.includes('--');
        const statusBadge = isComplete
            ? '<span class="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs">Calculated</span>'
            : '<span class="px-2 py-1 bg-gray-200 text-gray-600 rounded-full text-xs">Incomplete</span>';

        tbody.innerHTML += `
            <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm text-gray-600">${r.category}</td>
                <td class="px-4 py-3 text-sm font-medium text-gray-800">${r.name}</td>
                <td class="px-4 py-3 text-sm ${isComplete ? 'text-primary-600' : 'text-gray-400'} font-semibold">${r.value}</td>
                <td class="px-4 py-3">${statusBadge}</td>
            </tr>
        `;
    });
}

// Export Functions
function exportResults() {
    let csv = 'Category,Indicator,Value,Status\n';

    AppState.results.forEach(r => {
        const status = r.value.includes('--') ? 'Incomplete' : 'Calculated';
        csv += `"${r.category}","${r.name}","${r.value}","${status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'impact_indicators_' + new Date().toISOString().split('T')[0] + '.csv';
    a.click();
    URL.revokeObjectURL(url);
}

function printResults() {
    window.print();
}

// Utility Functions
function getVal(id) {
    const el = document.getElementById(id);
    return el ? (parseFloat(el.value) || 0) : 0;
}

function getSelectVal(id) {
    const el = document.getElementById(id);
    return el ? parseFloat(el.value) || 0 : 0;
}

function formatNumber(num, decimals = 2) {
    if (isNaN(num) || !isFinite(num)) return '--';
    return num.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

// Reset and start over
function startOver() {
    AppState.selectedIndicators = { economic: [], social: [], environmental: [] };
    AppState.inputData = {};
    AppState.results = [];

    // Reset UI
    document.querySelectorAll('.indicator-item').forEach(item => {
        item.classList.remove('selected');
    });
    document.querySelectorAll('.indicator-checkbox').forEach(cb => {
        cb.checked = false;
    });

    updateSelectionCounts();
    updateInputDataButton();
    showPage('selection');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    showPage('selection');
    updateSelectionCounts();
    updateInputDataButton();
});
