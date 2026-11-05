// Task: M-10 | Author: Marwan | Status: UNTESTED
// Client Script: Quotes, layout Standard, Create page (qte_validate_lines), Edit page (qte_validate_lines_edit), Clone page (qte_validate_lines_clone), Page Event onSave.
// Validation rules cannot use Quoted Items fields (Observed) -> the below-cost guard runs here. UI only (API / import not covered).
// Per line: Markup % >= 0 and Discount <= (Selling Unit Price - List Price) x Quantity, Selling Unit Price = List Price x (1 + Markup % / 100).
// When all lines are OK, a short summary shows the selling total and the margin % before the save.

// First value that is set among several property names (ZDK names vary)
function pick(o, names) {
    for (var n = 0; n < names.length; n++) {
        if (o && o[names[n]] !== undefined && o[names[n]] !== null && o[names[n]] !== '') {
            return o[names[n]];
        }
    }
    return '';
}

try {
    var rows = ZDK.Page.getField('Quoted_Items').getValue() || [];
    var errors = [];
    var costTotal = 0;
    var sellTotal = 0;
    rows.forEach(function (r, i) {
        var product = pick(r, ['Product_Name']);
        if (!product) {
            return; // blank row (not saved by Zoho)
        }
        var name = (typeof product === 'object') ? (product.name || '') : String(product);
        var label = 'Line ' + (i + 1) + ' (' + name + ')';
        var qty = Number(pick(r, ['Quantity'])) || 0;
        var cost = Number(pick(r, ['List_Price'])) || 0;
        var markup = Number(pick(r, ['Markup_Percent']));
        var discount = Number(pick(r, ['Discount'])) || 0;
        if (isNaN(markup)) {
            markup = 0;
        }
        if (markup < 0) {
            errors.push(label + ': Markup % cannot be negative.');
        }
        var sellUnit = cost * (1 + markup / 100);
        var maxDiscount = (sellUnit - cost) * qty;
        if (discount > maxDiscount + 0.005) {
            errors.push(label + ': discount ' + discount.toFixed(2) + ' brings the price below cost (max ' + maxDiscount.toFixed(2) + ').');
        }
        costTotal += cost * qty;
        sellTotal += sellUnit * qty - discount;
    });
    if (errors.length > 0) {
        ZDK.Client.showAlert('Price below cost: ' + errors.join(' | '));
        return false;
    }
    if (sellTotal > 0) {
        var margin = ((sellTotal - costTotal) / sellTotal) * 100;
        ZDK.Client.showMessage('Selling total ' + sellTotal.toFixed(2) + ' — margin ' + margin.toFixed(1) + '%');
    }
} catch (e) {
    // Never block silently: show the reason
    ZDK.Client.showAlert('Price check failed: ' + e.message);
    return false;
}
return true;
