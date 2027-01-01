
import { getGoogleAccessToken } from "./googleAuthService";

const SPREADSHEET_ID =
  "1lCB9dMc0yUxmHOfKpknNEZ5GVuh7eqx9A5LBw9mtTnQ";

const GOOGLE_SHEETS_API =
  "https://sheets.googleapis.com/v4/spreadsheets";

const MONTHS = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];

const TRANSACTION_TYPES = [
  "INCOME",
  "EXPENSE",
  "TRANSFER",
];

const CATEGORIES = [
  "Food",
  "Transport",
  "Education",
  "Health",
  "Personal Expenses",
  "Giving",
  "Saving",
  "Other Expenses",
  "Salary",
  "Business Income",
  "Gifts Received",
  "Other Income",
  "MAC(BOOM)",
];

const ACCOUNTS = [
  "Cash",
  "NMB Bank",
  "CRDB Bank",
  "Airtel Money",
  "M-Pesa",
];

async function getAuthorizedHeaders() {
  const accessToken = await getGoogleAccessToken();

  return {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };
}

export async function testGoogleSheetsConnection() {
  const headers = await getAuthorizedHeaders();

  const response = await fetch(
    `${GOOGLE_SHEETS_API}/${SPREADSHEET_ID}?fields=spreadsheetId,properties.title,sheets.properties`,
    {
      method: "GET",
      headers,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || "Unable to access Google Sheets."
    );
  }

  return {
    success: true,
    spreadsheetId: data.spreadsheetId,
    title: data.properties.title,
    sheets: data.sheets.map((sheet) => ({
      title: sheet.properties.title,
      sheetId: sheet.properties.sheetId,
    })),
  };
}

export async function getWorksheetNames() {
  const result = await testGoogleSheetsConnection();

  return result.sheets.map((sheet) => sheet.title);
}

export async function inspectWorksheet(sheetName, range = "A1:G5") {
  if (!sheetName || !range) {
    throw new Error("Worksheet name and range are required.");
  }

  const headers = await getAuthorizedHeaders();

  const formattedRange =
    `'${sheetName.replace(/'/g, "''")}'!${range}`;

  const encodedRange = encodeURIComponent(formattedRange);

  const response = await fetch(
    `${GOOGLE_SHEETS_API}/${SPREADSHEET_ID}/values/${encodedRange}`,
    {
      method: "GET",
      headers,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || "Unable to inspect worksheet."
    );
  }

  return {
    sheetName,
    range: data.range || formattedRange,
    values: data.values || [],
  };
}

function getMonthlyWorksheet(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Date must use the YYYY-MM-DD format.");
  }

  const parsedDate = new Date(`${date}T00:00:00Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    throw new Error("Please provide a valid transaction date.");
  }

  return MONTHS[parsedDate.getUTCMonth()];
}

function validateTransaction(transaction) {
  const {
    date,
    type,
    description,
    category,
    account,
    amount,
    toAccount,
  } = transaction;

  if (!date || !type || !description || !category || !account) {
    throw new Error("Please complete all required transaction fields.");
  }

  if (typeof type !== "string" ||
      !TRANSACTION_TYPES.includes(type.toUpperCase())) {
    throw new Error("Invalid transaction type.");
  }

  if (!CATEGORIES.includes(category)) {
    throw new Error("Please select a valid transaction category.");
  }

  if (!ACCOUNTS.includes(account)) {
    throw new Error("Please select a valid account.");
  }

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    throw new Error("Amount must be a number greater than zero.");
  }

  if (type.toUpperCase() === "TRANSFER") {
    if (!toAccount) {
      throw new Error("Please select the destination account.");
    }

    if (!ACCOUNTS.includes(toAccount)) {
      throw new Error("Please select a valid destination account.");
    }

    if (account === toAccount) {
      throw new Error(
        "Source and destination accounts must be different."
      );
    }
  } else if (toAccount) {
    throw new Error(
      "Destination account should only be provided for transfers."
    );
  }
}

export async function addTransaction(transaction) {
  if (!transaction || typeof transaction !== "object") {
    throw new Error("Invalid transaction information.");
  }

  validateTransaction(transaction);

  const worksheet = getMonthlyWorksheet(transaction.date);
  const headers = await getAuthorizedHeaders();

  const values = [[
    transaction.date,
    transaction.type.toUpperCase(),
    transaction.description.trim(),
    transaction.category,
    transaction.account,
    transaction.amount,
    transaction.toAccount || "",
  ]];

  // Row 15 contains the transaction table headings.
  // New records are appended beneath those headings.
  const range = encodeURIComponent(`'${worksheet}'!A15:G`);

  const url =
    `${GOOGLE_SHEETS_API}/${SPREADSHEET_ID}/values/${range}:append` +
    "?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS";

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ values }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || "Failed to save transaction."
    );
  }

  return {
    success: true,
    message: "Transaction saved successfully.",
    worksheet,
    updatedRange: data.updates?.updatedRange || null,
    updatedRows: data.updates?.updatedRows || 0,
  };
}
