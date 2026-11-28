// NOT DEPLOYED (Eid 2026-11-28 21:47: deferred after demo) — the org runs v1 (Line_No). v1 = git history before commit "Vendor_Quotes by Product".
// Task: M-07 | Author: Marwan (v2: Claude for Eid 2026-11-28) | Status: v2 UNTESTED (v1 UNTESTED)
// Client Script: BoMs, Detail Page (Standard), Blueprint Event beforeTransition (runs for every transition -> filter Submit here).
// v2 (Eid 2026-11-28): Vendor_Quotes rows point to the item by the lookup Quote_Product, not by Line_No → "priced" is keyed by Product id.
// Blocking checks on the saved BoM: Qty > 0 and a vendor price for every item product (same messages as bom_calculate). UI only.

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
    return (v && typeof v === 'object') ? String(pick(v, ['name', 'Product_Name', '_Product_Name'])) : '';
}
// Lookup id on a fetched subform row without a getter call: Zoho keeps it as a plain property "<Field>Lookup_Id"
// (Observed in bom_validate_items_edit, key found by its name without "_" in lower case). Getter only as fallback.
function lookupIdNoCall(r, field) {
    if (r && r[field] && typeof r[field] === 'object' && r[field].id) {
        return String(r[field].id);
    }
    var want = (field + 'lookupid').replace(/_/g, '').toLowerCase();
    var key = '';
    Object.getOwnPropertyNames(r || {}).forEach(function (k) {
        if (key === '' && k.replace(/_/g, '').toLowerCase() === want) {
            key = k;
        }
    });
    if (key !== '' && r[key]) {
        return String(r[key]);
    }
    var v = pick(r, [field, '_' + field]);
    if (typeof v === 'function') {
        v = v.call(r);
    }
    return (v && typeof v === 'object') ? String(v.id || '') : '';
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
    // Products that have at least one vendor price
    var priced = {};
    quotes.forEach(function (q) {
        var price = pick(q, ['Unit_Price', '_Unit_Price']);
        var pid = lookupIdNoCall(q, 'Quote_Product');
        if (price !== '' && pid !== '') {
            priced[pid] = true;
        }
    });
    var errors = [];
    items.forEach(function (r) {
        var lineNo = String(pick(r, ['Line_No', '_Line_No']));
        var label = 'Line ' + lineNo + ' (' + lookupName(r, 'Product') + ')';
        if (!(Number(pick(r, ['Qty', '_Qty'])) > 0)) {
            errors.push(label + ': Qty must be greater than 0.');
        }
        if (!priced[lookupIdNoCall(r, 'Product')]) {
            errors.push(label + ': no vendor price.');
        }
    });
    if (errors.length > 0) {
        ZDK.Client.showAlert('ERROR: ' + errors.join(' | '));
        return false;
    }
} catch (e) {
    ZDK.Client.showAlert('Submit check failed: ' + e.message);
    return false;
}
return true;
