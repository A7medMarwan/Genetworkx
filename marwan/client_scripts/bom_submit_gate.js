// Task: M-07 | Author: Marwan | Status: UNTESTED
// Client Script: BoMs, Detail Page (Standard), Blueprint Event beforeTransition, transition Submit.
// Blueprint has no Deluge validation before a transition (Zoho Kaizen #198/#204) -> run bom_calculate in submit mode here;
// an "ERROR…" result shows the message and stops the transition. UI only.
try {
    var result = ZDK.Apps.CRM.Functions.execute('bom_calculate', { bom_id: String($Page.record_id), mode: 'submit' });
    var text = String((result && result.details && result.details.output) || (result && result.output) || result);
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
