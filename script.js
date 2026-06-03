const $ = (id) => document.getElementById(id);

const fields = [
  'sellingPrice',
  'shippingCharged',
  'itemCost',
  'packagingCost',
  'shippingCost',
  'listingFee',
  'transactionFeePercent',
  'paymentFeePercent',
  'fixedPaymentFee',
  'adPercent',
  'targetMargin'
];

const scenarioAdRates = [0, 12, 15];

function money(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number.isFinite(value) ? value : 0);
}

function percent(value) {
  return `${Number.isFinite(value) ? value.toFixed(1) : '0.0'}%`;
}

function value(id) {
  const parsed = parseFloat($(id).value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function readInputs(adPercentOverride = null) {
  return {
    sellingPrice: value('sellingPrice'),
    shippingCharged: value('shippingCharged'),
    itemCost: value('itemCost'),
    packagingCost: value('packagingCost'),
    shippingCost: value('shippingCost'),
    listingFee: value('listingFee'),
    transactionFeeRate: value('transactionFeePercent') / 100,
    paymentFeeRate: value('paymentFeePercent') / 100,
    fixedPaymentFee: value('fixedPaymentFee'),
    adRate: (adPercentOverride === null ? value('adPercent') : adPercentOverride) / 100,
    targetMarginRate: Math.min(Math.max(value('targetMargin') / 100, 0.01), 0.95)
  };
}

function calculateModel(inputs) {
  const revenue = inputs.sellingPrice + inputs.shippingCharged;
  const baseCosts = inputs.itemCost + inputs.packagingCost + inputs.shippingCost;
  const transactionFee = revenue * inputs.transactionFeeRate;
  const paymentFee = revenue * inputs.paymentFeeRate + inputs.fixedPaymentFee;
  const adFee = inputs.sellingPrice * inputs.adRate;
  const fees = transactionFee + paymentFee + inputs.listingFee + adFee;
  const totalCosts = baseCosts + fees;
  const netProfit = revenue - totalCosts;
  const margin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

  const fixedCosts = inputs.itemCost + inputs.packagingCost + inputs.shippingCost - inputs.shippingCharged + inputs.listingFee + inputs.fixedPaymentFee;
  const percentageFees = inputs.transactionFeeRate + inputs.paymentFeeRate + inputs.adRate;
  const breakEvenPrice = Math.max(0, fixedCosts / Math.max(0.01, 1 - percentageFees));
  const recommendedPrice = Math.max(0, fixedCosts / Math.max(0.01, 1 - percentageFees - inputs.targetMarginRate));

  return {
    ...inputs,
    revenue,
    baseCosts,
    fees,
    totalCosts,
    netProfit,
    margin,
    breakEvenPrice,
    recommendedPrice
  };
}

function calculate() {
  const result = calculateModel(readInputs());

  $('totalRevenue').textContent = money(result.revenue);
  $('totalCosts').textContent = money(result.totalCosts);
  $('totalFees').textContent = money(result.fees);
  $('netProfit').textContent = money(result.netProfit);
  $('profitMargin').textContent = percent(result.margin);
  $('breakEvenPrice').textContent = money(result.breakEvenPrice);
  $('recommendedPrice').textContent = money(result.recommendedPrice);

  updateAdvice(result);
  updateScenarios(result.adRate * 100);
  updatePresetButtons(result.adRate * 100);
}

function updateAdvice({ netProfit, margin, adRate, shippingCost, sellingPrice, recommendedPrice, targetMarginRate }) {
  const box = $('adviceBox');
  const topline = document.querySelector('.result-topline');
  let title = 'Pricing Assistant estimate';
  let message = '';
  let tone = 'good';

  if (netProfit < 0) {
    title = 'This product is estimated to lose money';
    message = `Your selling price does not cover your costs and estimated fees. Your target price is ${money(recommendedPrice)} for a ${(targetMarginRate * 100).toFixed(0)}% margin. Consider raising the price, reducing costs, or avoiding ads until the numbers work.`;
    tone = 'bad';
  } else if (margin < 15) {
    title = 'Your estimated margin is thin';
    message = `A small increase in shipping, refunds, ads, or material costs could wipe out this profit. Consider testing a price closer to ${money(recommendedPrice)} or bundling products to improve average order value.`;
    tone = 'caution';
  } else if (adRate >= 0.10) {
    title = 'Ads may materially reduce profit';
    message = `Your ad/offsite ad percentage is high. Check whether ads are producing profitable orders, not just sales volume. If ads remain common, price closer to ${money(recommendedPrice)}.`;
    tone = 'caution';
  } else if (sellingPrice > 0 && shippingCost / sellingPrice > 0.25) {
    title = 'Shipping is a major cost';
    message = 'Shipping takes a large share of the sale. Consider charging more for shipping, increasing product price, or creating bundles to improve your margin.';
    tone = 'caution';
  } else if (margin >= 35) {
    title = 'This product has a healthy estimated margin';
    message = 'Your estimated margin is strong. Next, validate buyer demand at this price and monitor real seller statements for fee or cost changes.';
    tone = 'good';
  } else {
    title = 'This product is estimated to be profitable';
    message = `Your product is making money under these assumptions, but you may still want to test a price closer to ${money(recommendedPrice)} if you want a higher target margin.`;
    tone = 'caution';
  }

  box.className = `advice-box ${tone}`;
  box.innerHTML = `<h3>${title}</h3><p>${message}</p>`;
  topline.className = `result-topline ${tone === 'bad' ? 'negative' : tone === 'caution' ? 'warning' : 'positive'}`;
}

function updateScenarios(activeAdPercent) {
  const rows = scenarioAdRates.map((adPercent) => {
    const result = calculateModel(readInputs(adPercent));
    const isActive = Math.abs(activeAdPercent - adPercent) < 0.01;
    return `<tr class="${isActive ? 'active-row' : ''}"><td>${adPercent}%</td><td>${money(result.netProfit)}</td><td>${percent(result.margin)}</td><td>${money(result.recommendedPrice)}</td></tr>`;
  });

  $('scenarioRows').innerHTML = rows.join('');
}

function updatePresetButtons(activeAdPercent) {
  document.querySelectorAll('[data-ad-preset]').forEach((button) => {
    const preset = parseFloat(button.dataset.adPreset);
    button.classList.toggle('active', Math.abs(activeAdPercent - preset) < 0.01);
  });
}

function init() {
  $('year').textContent = new Date().getFullYear();
  $('profitForm').addEventListener('submit', (event) => {
    event.preventDefault();
    calculate();
  });
  fields.forEach((id) => $(id).addEventListener('input', calculate));
  document.querySelectorAll('[data-ad-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      $('adPercent').value = button.dataset.adPreset;
      calculate();
    });
  });
  calculate();
}

document.addEventListener('DOMContentLoaded', init);
