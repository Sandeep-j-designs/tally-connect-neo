/* What Vardhan's Tally company holds. Sample numbers, shaped like the summary the connector would send.
   vouchers = how many there are in Tally; the sync counts them as it reads them, in batches of the user's "vouchers per request".
   month = vouchers already in Tally this month, per module: Purchases, Sales, Banking.
   DEV: replace with GET /api/sync/summary */
const SYNC_RESULT={company:'Vardhan Precision Components',suppliers:86,customers:41,ledgers:214,vouchers:2186,from:'1 Apr',to:'16 Dec',
  gst:'regular, monthly returns, Maharashtra (27)',month:[41,23,64]};
