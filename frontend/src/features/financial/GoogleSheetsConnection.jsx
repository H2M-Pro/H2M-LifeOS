
import { useEffect, useState } from "react";

import { initializeGoogleAuth } from "../../services/googleAuthService";

import {
  testGoogleSheetsConnection,
  inspectWorksheet,
} from "../../services/googleSheetsService";

export default function GoogleSheetsConnection() {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [inspecting, setInspecting] = useState(false);

  const [connection, setConnection] = useState(null);
  const [worksheetData, setWorksheetData] = useState(null);

  const [error, setError] = useState("");

  // Initialize Google authentication.
  useEffect(() => {
    try {
      initializeGoogleAuth();
      setReady(true);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  // Connect to Google Sheets.
  async function handleConnect() {
    setLoading(true);
    setError("");
    setConnection(null);
    setWorksheetData(null);

    try {
      const result = await testGoogleSheetsConnection();

      setConnection(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Inspect January worksheet.
  async function handleInspectJanuary() {
    setInspecting(true);
    setError("");
    setWorksheetData(null);

    try {
      const result = await inspectWorksheet("JANUARY", "A1:G30");

      setWorksheetData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setInspecting(false);
    }
  }

  return (
    <section className="google-sheets-connection">
      <h2>Google Sheets Connection</h2>

      <p>
        Connect H2M LifeOS to your financial workbook.
      </p>

      <button
        type="button"
        onClick={handleConnect}
        disabled={!ready || loading}
      >
        {loading ? "Connecting..." : "Connect Google Sheets"}
      </button>

      {error && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}

      {connection && (
        <div className="connection-success">
          <h3>Connection successful</h3>

          <p>
            <strong>Workbook:</strong> {connection.title}
          </p>

          <h4>Worksheets</h4>

          <ul>
            {connection.sheets.map((sheet) => (
              <li key={sheet.sheetId}>
                {sheet.title}
              </li>
            ))}
          </ul>

          <hr />

          <h3>Worksheet Inspection</h3>

          <p>
            Inspect the first five rows of the JANUARY worksheet.
          </p>

          <button
            type="button"
            onClick={handleInspectJanuary}
            disabled={inspecting}
          >
            {inspecting
              ? "Inspecting..."
              : "Inspect January Worksheet"}
          </button>
        </div>
      )}

      {worksheetData && (
        <div className="worksheet-inspection">
          <h3>
            {worksheetData.sheetName} Worksheet Data
          </h3>

          <p>
            <strong>Range:</strong> {worksheetData.range}
          </p>

          {worksheetData.values.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table border="1" cellPadding="10">
                <tbody>
                  {worksheetData.values.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No data found in this worksheet range.</p>
          )}
        </div>
      )}
    </section>
  );
}
