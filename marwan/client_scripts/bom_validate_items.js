// Task: M-05 | Author: Marwan | Status: TESTED
// Client Script: BoMs, layout Standard, Create page (bom_validate_items), Edit page (bom_validate_items_edit), Clone page (bom_validate_items_clone), Page Event onSave.
// Validation rules do not receive subform rows (M-05 Finding), so the item checks run here (UI only).
// 1) Qty > 0 on every BoM Items line.  2) Edit: a collaborator (not owner, not Administrator) cannot change BoM Items.

// Zoho shows one blank row on a new BoM; a fully empty row is not saved, so it is skipped (Observed: blank row blocked a BoM without items)
var items = (ZDK.Page.getField('BoM_Items').getValue() || []).filter(function (r) {
    return !(r.Product == null && (r.Qty == null || r.Qty === '') && (r.Line_No == null || r.Line_No === ''));
});
for (var i = 0; i < items.length; i++) {
    var qty = Number(items[i].Qty);
    if (!(qty > 0)) {
        ZDK.Client.showAlert('Qty must be greater than 0 on every item line.');
        return false;
    }
}

// Create page: nothing more to check here (bom_validate_create runs on save)
if (!$Page.record_id) {
    return true;
}

var user = $Crm.user;
if (user.profile && user.profile.name === 'Administrator') {
    return true;
}

// First value that is set among several property names (ZDK names vary: Line_No / LineNo / _Line_No)
function pick(o, names) {
    for (var n = 0; n < names.length; n++) {
        if (o && o[names[n]] !== undefined && o[names[n]] !== null && o[names[n]] !== '') {
            return o[names[n]];
        }
    }
    return '';
}
// Lookup id: the object {id, name} on the page; on a fetched record the lookup is a getter method, e.g. Product() (Observed)
function lookupId(o, field) {
    var v = pick(o, [field, '_' + field]);
    if (typeof v === 'function') {
        v = v.call(o);
    }
    if (v && typeof v === 'object') {
        return String(v.id || '');
    }
    if (v) {
        return String(v);
    }
    return String(pick(o, [field + '_Lookup_Id', field + 'LookupId', '_' + field + '_Lookup_Id']));
}
// Line No | Product id | Qty, sorted, so only real changes count
function itemKeys(rows) {
    var keys = [];
    (rows || []).forEach(function (r) {
        keys.push(String(pick(r, ['Line_No', 'LineNo', '_Line_No'])) + '|' + lookupId(r, 'Product') + '|' + Number(pick(r, ['Qty', '_Qty'])));
    });
    return keys.sort().join(',');
}

try {
    var saved = ZDK.Apps.CRM.BoMs.fetchById($Page.record_id);
    if (lookupId(saved, 'Owner') === String(user.id)) {
        return true;
    }
    var savedItems = pick(saved, ['BoM_Items', 'BoMItems', '_BoM_Items']) || [];
    if (itemKeys(items) !== itemKeys(savedItems)) {
        ZDK.Client.showAlert('Collaborators can edit Vendor Quotes only.');
        return false;
    }
} catch (e) {
    // Never block silently: show the reason
    ZDK.Client.showAlert('BoM check failed: ' + e.message);
    return false;
}
return true;
