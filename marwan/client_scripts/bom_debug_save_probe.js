// Task: M-05 follow-up 2026-11-10 | Author: Marwan | Status: TESTED
// TEMPORARY probe (Inactive / deleted after the test; kept here as the record of the Observed results). Client Script: BoMs, layout Standard, Edit page, Page Event onSave.
// Run 1 (full check on BOM-0004, 100 lines) ended in "Timeout" in the Client Script preview (Observed) -> no alert.
// This version stops after one step so we see which step is slow. Change STOP and run again:
//   STOP = 1 -> stop after fetchById
//   STOP = 2 -> also read Line No + Qty of the saved lines (no lookups)
//   STOP = 3 -> also read Product of the saved lines (getter method) — Timeout on 100 lines, no alert, not saved (Observed)
//   STOP = 4 -> list the properties of saved line 1: Product id is plain text ProductLookup_Id, Qty = _Qty, Line No = LineNo (Observed)
//   STOP = 5 -> the new compare on all 100 lines, no getter: unchanged -> changed false (481 ms), Qty 2->4 -> changed true (655 ms) (Observed 2026-11-10)
//   The key is really "_Product_Lookup_Id" (char codes 95.80…): showAlert drops some "_" so STOP 4 displayed "ProductLookup_Id",
//   and r["ProductLookup_Id"] is undefined (Observed). The key is taken from Object.getOwnPropertyNames.
// ALWAYS stops the save (nothing is changed).
var STOP = 5;
var steps = [];
var t0 = Date.now();
var tPrev = t0;
function mark(label) {
    var now = Date.now();
    steps.push(label + ' (+' + (now - tPrev) + ' ms)');
    tPrev = now;
}
function pick(o, names) {
    for (var n = 0; n < names.length; n++) {
        if (o && o[names[n]] !== undefined && o[names[n]] !== null && o[names[n]] !== '') {
            return o[names[n]];
        }
    }
    return '';
}
function done() {
    steps.push('STOP ' + STOP + ', total ' + (Date.now() - t0) + ' ms');
    ZDK.Client.showAlert('DEBUG (save stopped): ' + steps.join(' | '));
}
try {
    var rows = ZDK.Page.getField('BoM_Items').getValue() || [];
    mark('page rows ' + rows.length);
    var saved = ZDK.Apps.CRM.BoMs.fetchById($Page.record_id);
    mark('fetchById');
    if (STOP === 1) {
        done();
        return false;
    }
    var savedRows = pick(saved, ['BoM_Items', 'BoMItems', '_BoM_Items']);
    if (typeof savedRows === 'function') {
        savedRows = savedRows.call(saved);
    }
    savedRows = savedRows || [];
    mark('saved rows ' + savedRows.length);
    var savedQty = savedRows.map(function (r) {
        return String(pick(r, ['Line_No', 'LineNo', '_Line_No'])) + '|' + Number(pick(r, ['Qty', '_Qty']));
    });
    mark('saved Line No + Qty read, first ' + (savedQty.length > 0 ? savedQty[0] : 'none'));
    if (STOP === 2) {
        done();
        return false;
    }
    // STOP 5: the new collaborator compare (Line No | ProductLookup_Id | Qty, no getter) on all lines
    if (STOP === 5) {
        // Run 1 of STOP 5: r['ProductLookup_Id'] gave '' although STOP 4 listed it (Observed) -> take the exact key from the
        // property list (name without "_", lower case = "productlookupid") and read it with that key
        var pidKey = '';
        if (savedRows.length > 0) {
            Object.getOwnPropertyNames(savedRows[0]).forEach(function (k) {
                if (pidKey === '' && k.replace(/_/g, '').toLowerCase() === 'productlookupid') {
                    pidKey = k;
                }
            });
        }
        var codes = [];
        for (var c = 0; c < pidKey.length; c++) {
            codes.push(pidKey.charCodeAt(c));
        }
        mark('pid key "' + pidKey + '" length ' + pidKey.length + ' codes ' + codes.join('.') + ', by name: "' + String(savedRows.length > 0 ? savedRows[0]['ProductLookup_Id'] : '') + '"');
        var keyOf = function (r, isSaved) {
            var pid = isSaved ? String((pidKey !== '' && r[pidKey]) || '') : String((r.Product && r.Product.id) || '');
            return String(pick(r, ['Line_No', 'LineNo', '_Line_No'])) + '|' + pid + '|' + Number(pick(r, ['Qty', '_Qty']));
        };
        var pageKeys = rows.map(function (r) { return keyOf(r, false); }).sort().join(',');
        var savedKeys = savedRows.map(function (r) { return keyOf(r, true); }).sort().join(',');
        mark('items changed: ' + (pageKeys !== savedKeys) + ', page first ' + keyOf(rows[0], false) + ', saved first ' + keyOf(savedRows[0], true));
        done();
        return false;
    }
    // STOP 4: list the own properties of one saved line (no getter is called) to find the Product id without Product()
    if (STOP === 4) {
        var r0 = savedRows.length > 0 ? savedRows[0] : null;
        var props = [];
        if (r0) {
            Object.getOwnPropertyNames(r0).forEach(function (k) {
                var d = Object.getOwnPropertyDescriptor(r0, k);
                var kind = d && d.get ? 'getter' : typeof r0[k];
                var val = '';
                if (kind === 'string' || kind === 'number') {
                    val = '=' + String(r0[k]).substring(0, 30);
                } else if (kind === 'object' && r0[k] !== null) {
                    val = '{' + Object.keys(r0[k]).slice(0, 5).join(',') + '}' + (r0[k].id ? ' id=' + r0[k].id : '');
                }
                props.push(k + ':' + kind + val);
            });
        }
        mark('line 1 props: ' + props.join(' ; '));
        done();
        return false;
    }
    var first = savedRows.length > 0 ? savedRows[0] : null;
    var firstProduct = first ? pick(first, ['Product', '_Product']) : null;
    mark('Product is a ' + typeof firstProduct);
    var count = 0;
    savedRows.forEach(function (r) {
        var v = pick(r, ['Product', '_Product']);
        if (typeof v === 'function') {
            v = v.call(r);
        }
        if (v) {
            count = count + 1;
        }
    });
    mark('saved Product read for ' + count + ' lines');
    done();
} catch (e) {
    mark('ERROR ' + e.message);
    done();
}
return false;
