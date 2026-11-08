// Task: M-16 | Author: Marwan | Status: TESTED
// Client Script: Deals, Detail Page (Standard), Blueprint Event beforeTransition (runs for every transition -> filter here).
// BP_Deals_Stage Discovery -> Solution Design is refused while the Deal has a Tender (Tenders.Deals = this Deal) in Tender_Phase "RFP Study".
// Transition criteria cannot use fields of a related module (Deals criteria list has no Tenders fields — Observed 2026-11-08) and the
// Blueprint has no Deluge step before a transition (M-07 finding) -> UI check here. ZDK.Apps.CRM.Tenders.searchByCriteria by Deals works (Observed M-16 T3).
// Any error blocks the transition with the reason (fail closed).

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
    if (tName !== 'Move to Solution Design') {
        return true;
    }
    var tenders = ZDK.Apps.CRM.Tenders.searchByCriteria('(Deals:equals:' + $Page.record_id + ')') || [];
    var blocked = [];
    tenders.forEach(function (t) {
        if (String(pick(t, ['Tender_Phase', '_Tender_Phase'])) === 'RFP Study') {
            blocked.push(String(pick(t, ['Name', '_Name'])));
        }
    });
    if (blocked.length > 0) {
        ZDK.Client.showAlert('The Tender ' + blocked.join(', ') + ' is still in RFP Study. Finish the RFP study (Go Decision) before moving the Deal to Solution Design.');
        return false;
    }
} catch (e) {
    ZDK.Client.showAlert('Solution Design check failed: ' + e.message);
    return false;
}
return true;
