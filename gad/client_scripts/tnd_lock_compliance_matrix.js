// Task: G-07 (round 5 fix 1) | Author: Gad | Status: TESTED 2026-11-05 (TEST G07 Deal 6 Envelopes Submitted: Required Spec edit blocked, Booklet Cost saved; TEST G07 Deal 15 RFP Study: matrix row added and saved)
// Client Script: Tenders, layout Standard, Edit page (tnd_lock_compliance_matrix), Page Event onSave.
// The phase validation rule does not run when Tender_Phase is not edited (Observed round 4), so the Compliance Matrix lock runs here.
// Saved phase Envelopes Submitted / Technically Qualified / Awarded + Compliance Matrix rows differ from the saved record
// (row count, Clause No, Required Spec, Compliance Status, Datasheet) -> block the save. UI only (API / function writes not covered).
// Verified 2026-11-05: ZDK.Apps.CRM.Tenders.fetchById returns the subform rows; Datasheet matches by file id, Status is plain text
// -> any error is shown, never blocked silently.

var LOCKED_PHASES = ['Envelopes Submitted', 'Technically Qualified', 'Awarded'];

// First value that is set among several property names (ZDK names vary)
function pick(o, names) {
    for (var n = 0; n < names.length; n++) {
        if (o && o[names[n]] !== undefined && o[names[n]] !== null && o[names[n]] !== '') {
            return o[names[n]];
        }
    }
    return '';
}

// Comparable text for a field value: picklist / lookup object, file list or plain value
function norm(v) {
    if (v === undefined || v === null) {
        return '';
    }
    if (Array.isArray(v)) {
        return v.map(norm).join(',');
    }
    if (typeof v === 'object') {
        // 'id' first: the page gives a file only its id, the saved record also has File_Id__s (Observed round 5, TEST G07 Deal 6)
        return String(pick(v, ['id', 'File_Id__s', 'file_Id', 'value', 'name', 'File_Name__s']));
    }
    return String(v).trim();
}

function signature(rows) {
    var parts = [];
    (rows || []).forEach(function (r) {
        var clause = norm(pick(r, ['Clause_No']));
        if (!clause) {
            return; // blank row (not saved by Zoho)
        }
        parts.push([clause, norm(pick(r, ['Required_Spec'])), norm(pick(r, ['Status'])), norm(pick(r, ['Datasheet']))].join('~'));
    });
    return parts.length + '|' + parts.join('|');
}

try {
    var recordId = pick($Page, ['record_id', 'recordId']);
    if (!recordId) {
        return true;
    }
    // Tender_Phase is Read Only on the page (Blueprint field), so the page value = the saved phase; only locked phases read the saved record
    var pagePhase = norm(ZDK.Page.getField('Tender_Phase').getValue());
    if (LOCKED_PHASES.indexOf(pagePhase) === -1) {
        return true;
    }
    var saved = ZDK.Apps.CRM.Tenders.fetchById(recordId);
    var savedPhase = norm(pick(saved, ['Tender_Phase']));
    if (LOCKED_PHASES.indexOf(savedPhase) === -1) {
        return true;
    }
    var pageRows = ZDK.Page.getField('Compliance_Matrix').getValue() || [];
    var savedRows = pick(saved, ['Compliance_Matrix']) || [];
    var before = signature(savedRows);
    var after = signature(pageRows);
    console.log('tnd_lock_compliance_matrix: phase=' + savedPhase + ' saved=' + before + ' page=' + after);
    console.log('tnd_lock_compliance_matrix datasheet raw: saved=' + JSON.stringify(savedRows.map(function (r) { return r.Datasheet; })) + ' page=' + JSON.stringify(pageRows.map(function (r) { return r.Datasheet; })));
    if (before !== after) {
        ZDK.Client.showAlert('Compliance Matrix is locked after Envelopes Submitted.');
        return false;
    }
} catch (e) {
    // Never block silently: show the reason
    ZDK.Client.showAlert('Compliance Matrix lock check failed: ' + e.message);
    return false;
}
return true;
