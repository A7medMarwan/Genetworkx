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
var saved = ZDK.Apps.CRM.BoMs.fetchById($Page.record_id);
// fetchById can give lookups as <Field>LookupId with the object null (Observed on subform rows)
var ownerId = saved.OwnerLookupId || (saved.Owner && saved.Owner.id) || '';
if (String(ownerId) === String(user.id)) {
    return true;
}

// Line No | Product id | Qty, sorted, so only real changes count.
// ZDK subform keys have no underscores (LineNo); the page gives Product {id}, fetchById gives ProductLookupId (Observed).
function itemKeys(rows) {
    var keys = [];
    (rows || []).forEach(function (r) {
        var productId = r.ProductLookupId || (r.Product && r.Product.id) || '';
        keys.push(String(r.LineNo) + '|' + String(productId) + '|' + Number(r.Qty));
    });
    return keys.sort().join(',');
}
if (itemKeys(items) !== itemKeys(saved.BoM_Items)) {
    ZDK.Client.showAlert('Collaborators can edit Vendor Quotes only.');
    return false;
}
return true;
