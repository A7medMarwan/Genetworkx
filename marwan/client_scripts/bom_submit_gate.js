// Task: M-07 | Author: Marwan | Status: UNTESTED
// Client Script: BoMs, Detail Page (Standard), Blueprint Event beforeTransition (runs for every transition -> filter Submit here).
// Blueprint has no Deluge validation before a transition (Zoho Kaizen #198/#204), and arguments sent with
// ZDK.Apps.CRM.Functions.execute never reached the function (params and body empty — Observed), so the Submit
// blocking checks run here on the saved BoM: Qty > 0 and a vendor price for every item line (same messages as bom_calculate).
// The calculation itself (cheapest vendor, totals) runs in bom_after_transition -> bom_calculate(submit). UI only.

// First value that is set among several property names
function pick(o, names) {
    for (var n = 0; n < names.length; n++) {
        if (o && o[names[n]] !== undefined && o[names[n]] !== null && o[names[n]] !== '') {
            return o[names[n]];
        }
    }
    return '';
}
// Lookup name: on a fetched record the lookup is a getter method, e.g. Product() (Observed)
function lookupName(o, field) {
    var v = pick(o, [field, '_' + field]);
    if (typeof v === 'function') {
        v = v.call(o);
    }
    // The getter can return a record of the looked-up module (Products -> Product_Name), not {id, name}
    return (v && typeof v === 'object') ? String(pick(v, ['name', 'Product_Name', '_Product_Name'])) : '';
}

try {
    var tName = String((transition && transition.name) || '');
    if (tName !== 'Submit') {
        return true;
    }
    var bom = ZDK.Apps.CRM.BoMs.fetchById($Page.record_id);
    var items = pick(bom, ['BoM_Items', '_BoM_Items']) || [];
    var quotes = pick(bom, ['Vendor_Quotes', '_Vendor_Quotes']) || [];
    if (items.length === 0) {
        ZDK.Client.showAlert('ERROR: the BoM has no item lines.');
        return false;
    }
    // Line numbers that have at least one vendor price
    var priced = {};
    quotes.forEach(function (q) {
        var price = pick(q, ['Unit_Price', '_Unit_Price']);
        if (price !== '') {
            priced[String(pick(q, ['Line_No', '_Line_No']))] = true;
        }
    });
    var errors = [];
    items.forEach(function (r) {
        var lineNo = String(pick(r, ['Line_No', '_Line_No']));
        var label = 'Line ' + lineNo + ' (' + lookupName(r, 'Product') + ')';
        if (!(Number(pick(r, ['Qty', '_Qty'])) > 0)) {
            errors.push(label + ': Qty must be greater than 0.');
        }
        if (!priced[lineNo]) {
            errors.push(label + ': no vendor price.');
        }
    });
    if (errors.length > 0) {
        ZDK.Client.showAlert('ERROR: ' + errors.join(' | '));
        return false;
    }
} catch (e) {
    // Never block silently: show the reason
    ZDK.Client.showAlert('Submit check failed: ' + e.message);
    return false;
}
return true;
