# Google Sheets

Use Apps Script to read JSON into cells. `IMPORTDATA` expects CSV or TSV, so use the custom function below for this API.

1. Open a sheet. Choose **Extensions → Apps Script**.
2. Paste the code below and save it.
3. In cells A2–D2, enter `3`, `750g`, `3.8`, and `1kg`.
4. In E2, enter `=UNITPRICE_COMPARE(A2,B2,C2,D2)`. Leave the cells to its right empty. Some locales use semicolons between function arguments.

```js
/**
 * Compares two packs and returns a verdict, exact rates, the common unit and ranks.
 * @customfunction
 */
function UNITPRICE_COMPARE(priceA, sizeA, priceB, sizeB) {
  var base = 'https://unitprice.nuttakul-sv.workers.dev';
  var response = UrlFetchApp.fetch(base + '/v1/compare', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ offers: [
      { price: priceA, size: String(sizeA) },
      { price: priceB, size: String(sizeB) }
    ] }),
    muteHttpExceptions: true
  });
  var data = JSON.parse(response.getContentText());
  if (response.getResponseCode() !== 200) {
    throw new Error(data.error.message);
  }
  return [[data.verdict, data.offers[0].unit_price_exact, data.offers[1].unit_price_exact, data.per, data.offers[0].rank, data.offers[1].rank]];
}
```

The result fills six cells with the verdict, two exact rate strings, the common unit and two ranks. Use the returned ranks because rounded prices can look identical. Prices must use the same currency. These inputs produce rates of `4` and `19/5` per kg, with B cheaper by 5%.

Apps Script has its own request quotas and execution limits. Avoid one request for every cell in a large sheet. For many rows, collect up to 10 comparisons with at most 20 offers in total in one array and POST it to `/v1/compare`; read `results` in the returned object. Google receives the cell values sent by the script. Do not send personal information in labels.
