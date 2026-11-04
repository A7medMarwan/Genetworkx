// Task: M-07 | Author: Marwan | Status: UNTESTED
// Client Script: BoMs, Detail Page (Standard), Blueprint Event beforeTransition (runs for every transition -> filter Submit here).
// Blueprint has no Deluge validation before a transition (Zoho Kaizen #198/#204) -> run bom_calculate in submit mode here;
// an "ERROR…" result shows the message and stops the transition. UI only.
// bom_submit_check must have REST API (OAuth) enabled (else execute returns status "error", code NOTACTIVE — Observed).
try {
    var tName = String((transition && transition.name) || '');
    if (tName !== 'Submit') {
        return true;
    }
    // Arguments from execute() never reached bom_calculate's parameters (3 forms tried — Observed),
    // so the REST wrapper bom_submit_check reads bom_id from crmAPIRequest and runs bom_calculate in submit mode.
    var result = ZDK.Apps.CRM.Functions.execute('bom_submit_check', { bom_id: String($Page.record_id) });
    // A failed call must stop the Submit too (fail closed)
    if (result && result.status === 'error') {
        ZDK.Client.showAlert('Submit check failed: ' + (result.message || result.code));
        return false;
    }
    var text = String((result && result.details && result.details.output) || (result && result.output) || '');
    if (text.indexOf('ERROR') === 0) {
        ZDK.Client.showAlert(text);
        return false;
    }
} catch (e) {
    // Never block silently: show the reason
    ZDK.Client.showAlert('Submit check failed: ' + e.message);
    return false;
}
return true;
