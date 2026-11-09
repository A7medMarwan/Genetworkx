// Task: M-10 (+ M-13 clone lock, + M-15 Tender List Price) | Author: Marwan | Status: UNTESTED
// Client Script: Quotes, layout Standard, Create page (qte_validate_lines), Edit page (qte_validate_lines_edit), Clone page (qte_validate_lines_clone), Page Event onSave.
// Validation rules cannot use Quoted Items fields (Observed) -> the below-cost guard runs here. UI only (API / import not covered).
// Per line: Markup % >= 0 and Discount <= (Selling Unit Price - List Price) x Quantity, Selling Unit Price = List Price x (1 + Markup % / 100).
// When all lines are OK, a short summary shows the selling total and the margin % before the save.
// M-13: on a saved negotiation clone (Parent Quote set), List Price / Vendor / Vendor Unit Price of a saved line cannot change and
// no manual line can be added (lines come from BoMs). Server guard: qte_clone_guard (restores the values on save).

// First value that is set among several property names (ZDK names vary)
function pick(o, names) {
    for (var n = 0; n < names.length; n++) {
        if (o && o[names[n]] !== undefined && o[names[n]] !== null && o[names[n]] !== '') {
            return o[names[n]];
        }
    }
    return '';
}
// Lookup id: page rows give {id, name}; a fetched record gives a getter method (Observed on BoMs)
function lookupId(o, field) {
    var v = pick(o, [field, '_' + field]);
    if (typeof v === 'function') {
        v = v.call(o);
    }
    return (v && typeof v === 'object') ? String(pick(v, ['id', '_id'])) : String(v || '');
}

try {
    var rows = ZDK.Page.getField('Quoted_Items').getValue() || [];
    var errors = [];
    // M-13 clone lock: compare each line with the PARENT line of the same Product + Source BoM
    // (page rows have no line id — Observed: row.id undefined — so lines cannot be matched to the saved record by id)
    var parentQuote = ZDK.Page.getField('Parent_Quote').getValue();
    var parentId = parentQuote ? String(pick(parentQuote, ['id'])) : '';
    var isTender = String(ZDK.Page.getField('Opportunity_Type').getValue() || '') === 'Tender';
    if (parentId) {
        var parent = ZDK.Apps.CRM.Quotes.fetchById(parentId);
        var parentRows = pick(parent, ['Quoted_Items', '_Quoted_Items']);
        if (typeof parentRows === 'function') {
            parentRows = parentRows.call(parent);
        }
        var byKey = {};
        (parentRows || []).forEach(function (p) {
            byKey[lookupId(p, 'Product_Name') + '|' + lookupId(p, 'Source_BoM')] = p;
        });
        var lockErrors = [];
        rows.forEach(function (r, i) {
            if (!pick(r, ['Product_Name'])) {
                return; // blank row
            }
            var srcBom = lookupId(r, 'Source_BoM');
            var p = byKey[lookupId(r, 'Product_Name') + '|' + srcBom];
            if (!p) {
                if (!srcBom) {
                    lockErrors.push('Line ' + (i + 1) + ': new lines cannot be added by hand on a negotiation clone (add them from a BoM).');
                }
                return; // line added from a BoM: no parent line to compare
            }
            // M-15: on a Tender quote List Price is set by the server (base cost x tender uplift) -> not compared
            if (!isTender && Math.abs((Number(pick(r, ['List_Price'])) || 0) - (Number(pick(p, ['List_Price', '_List_Price'])) || 0)) > 0.005) {
                lockErrors.push('Line ' + (i + 1) + ': List Price (cost) is locked.');
            }
            if (Math.abs((Number(pick(r, ['Vendor_Unit_Price'])) || 0) - (Number(pick(p, ['Vendor_Unit_Price', '_Vendor_Unit_Price'])) || 0)) > 0.005) {
                lockErrors.push('Line ' + (i + 1) + ': Vendor Unit Price is locked.');
            }
            if (lookupId(r, 'Vendor') !== lookupId(p, 'Vendor')) {
                lockErrors.push('Line ' + (i + 1) + ': Vendor is locked.');
            }
        });
        if (lockErrors.length > 0) {
            ZDK.Client.showAlert('Negotiation clone: vendor and cost cannot change. ' + lockErrors.join(' | '));
            return false;
        }
    }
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
