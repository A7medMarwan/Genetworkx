// Task: M-13 | Author: Marwan | Status: TESTED
// Client Script: Quotes, Detail Page (Standard), Blueprint Event beforeTransition (runs for every transition -> filter here).
// A negotiation clone (Parent Quote set) cannot be submitted while one of its Supplementary BoMs (Target_Quote = this quote)
// is Draft or Pending Approval. Blueprint criteria cannot read related BoMs and there is no Deluge "before" step (M-07 finding)
// -> UI check here. ZDK.Apps.CRM.BoMs.searchByCriteria by Target_Quote works (Observed M-13 T3); any error blocks the transition with the reason.

function pick(o, names) {
    for (var n = 0; n < names.length; n++) {
        if (o && o[names[n]] !== undefined && o[names[n]] !== null && o[names[n]] !== '') {
            return o[names[n]];
        }
    }
    return '';
}

try {
    var tName = String((transition && transition.name) || '');
    if (tName !== 'Submit' && tName !== 'Submit for Approval') {
        return true;
    }
    var quote = ZDK.Apps.CRM.Quotes.fetchById($Page.record_id);
    var parent = pick(quote, ['Parent_Quote', '_Parent_Quote']);
    if (typeof parent === 'function') {
        parent = parent.call(quote);
    }
    if (!parent) {
        return true; // not a clone
    }
    var boms = ZDK.Apps.CRM.BoMs.searchByCriteria('(Target_Quote:equals:' + $Page.record_id + ')') || [];
    var open = [];
    boms.forEach(function (b) {
        var st = String(pick(b, ['BoM_Status', '_BoM_Status']));
        if (st === 'Draft' || st === 'Pending Approval') {
            open.push(String(pick(b, ['Name', '_Name'])) + ' (' + st + ')');
        }
    });
    if (open.length > 0) {
        ZDK.Client.showAlert('This clone cannot be submitted while its Supplementary BoM is open: ' + open.join(', ') + '.');
        return false;
    }
} catch (e) {
    ZDK.Client.showAlert('Submit check failed: ' + e.message);
    return false;
}
return true;
