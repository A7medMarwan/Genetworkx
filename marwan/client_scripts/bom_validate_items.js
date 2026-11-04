// Task: M-05 | Author: Marwan | Status: UNTESTED
// Client Script: BoMs, layout Standard, Create page (bom_validate_items), Edit page (bom_validate_items_edit), Clone page (bom_validate_items_clone), Page Event onSave.
// Validation rules do not receive subform rows (M-05 Finding), so the item checks run here (UI only).
// 1) Qty > 0 on every BoM Items line.  2) Edit: a collaborator (not owner, not Administrator) cannot change BoM Items.

var items = ZDK.Page.getField('BoM_Items').getValue() || [];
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

// ZDK objects do not always expose their fields as plain properties (LineNo, ProductLookupId, Owner read as undefined
// although JSON.stringify shows them — Observed), so read them from a plain JSON copy.
function plain(obj) {
    return obj ? JSON.parse(JSON.stringify(obj)) : {};
}
// Lookup id: <Field>LookupId, or <Field>.id, or <Field> as text
function lookupId(o, field) {
    if (o[field + 'LookupId']) {
        return String(o[field + 'LookupId']);
    }
    var v = o[field];
    if (v && typeof v === 'object') {
        return String(v.id || '');
    }
    return v ? String(v) : '';
}

var saved = plain(ZDK.Apps.CRM.BoMs.fetchById($Page.record_id));
if (lookupId(saved, 'Owner') === String(user.id)) {
    return true;
}

// Line No | Product id | Qty, sorted, so only real changes count
function itemKeys(rows) {
    var keys = [];
    (rows || []).forEach(function (row) {
        var r = plain(row);
        var lineNo = (r.LineNo !== undefined) ? r.LineNo : r.Line_No;
        keys.push(String(lineNo) + '|' + lookupId(r, 'Product') + '|' + Number(r.Qty));
    });
    return keys.sort().join(',');
}
var savedItems = saved.BoMItems || saved.BoM_Items || [];
if (itemKeys(items) !== itemKeys(savedItems)) {
    ZDK.Client.showAlert('Collaborators can edit Vendor Quotes only.');
    return false;
}
return true;
