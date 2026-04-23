// import { useState, useRef, useCallback } from "react";
// import * as XLSX from "xlsx";

// export default function App() {
//   const [rows, setRows] = useState([]);
//   const [headers, setHeaders] = useState([]);
//   const [fileName, setFileName] = useState("");
//   const [userId, setUserId] = useState(1);
//   const [copied, setCopied] = useState(false);
//   const [dragging, setDragging] = useState(false);
//   const fileInputRef = useRef(null);

//   const processFile = useCallback((file) => {
//     if (!file) return;
//     const reader = new FileReader();
//     reader.onload = (e) => {
//       const wb = XLSX.read(e.target.result, { type: "binary" });
//       const ws = wb.Sheets[wb.SheetNames[0]];
//       const data = XLSX.utils.sheet_to_json(ws, { defval: "" });
//       if (!data.length) return;
//       setHeaders(Object.keys(data[0]));
//       setRows(data);
//       setFileName(file.name);
//     };
//     reader.readAsBinaryString(file);
//   }, []);

//   const handleFileChange = (e) => processFile(e.target.files[0]);

//   const handleDrop = (e) => {
//     e.preventDefault();
//     setDragging(false);
//     processFile(e.dataTransfer.files[0]);
//   };

//   const buildArray = () => {
//     return rows.map((row) => {
//       const entry = {};
//       headers.forEach((h) => {
//         const key = h.toLowerCase().replace(/\s+/g, "_");
//         entry[key] = String(row[h]);
//       });
//       entry["user_id"] = userId;
//       return entry;
//     });
//   };

//   const buildPhpString = () => {
//     const arr = buildArray();
//     let lines = ["["];
//     arr.forEach((item, i) => {
//       lines.push("    [");
//       Object.entries(item).forEach(([k, v]) => {
//         if (k === "user_id") {
//           lines.push(`        '${k}' => ${v},`);
//         } else {
//           lines.push(`        '${k}' => '${String(v).replace(/'/g, "\\'")}',`);
//         }
//       });
//       lines.push("    ]" + (i < arr.length - 1 ? "," : ""));
//     });
//     lines.push("]");
//     return lines.join("\n");
//   };

//   const handleCopy = () => {
//     navigator.clipboard.writeText(buildPhpString()).then(() => {
//       setCopied(true);
//       setTimeout(() => setCopied(false), 2000);
//     });
//   };

//   const handleDownload = () => {
//     const blob = new Blob([buildPhpString()], { type: "text/plain" });
//     const a = document.createElement("a");
//     a.href = URL.createObjectURL(blob);
//     a.download = "output_array.txt";
//     a.click();
//   };

//   const handleDownloadJSON = () => {
//     const blob = new Blob([JSON.stringify(buildArray(), null, 2)], {
//       type: "application/json",
//     });
//     const a = document.createElement("a");
//     a.href = URL.createObjectURL(blob);
//     a.download = "output_array.json";
//     a.click();
//   };

//   const previewRows = rows.slice(0, 5);
//   const phpOutput = rows.length ? buildPhpString() : "";

//   return (
//     <div style={styles.page}>
//       <div style={styles.container}>
//         <div style={styles.header}>
//           <h1 style={styles.title}>Excel → PHP Array</h1>
//           <p style={styles.subtitle}>
//             Upload a spreadsheet and get a PHP array with{" "}
//             <code style={styles.code}>user_id</code> injected.
//           </p>
//         </div>

//         {/* Drop Zone */}
//         <div
//           style={{
//             ...styles.dropZone,
//             ...(dragging ? styles.dropZoneActive : {}),
//           }}
//           onClick={() => fileInputRef.current?.click()}
//           onDragOver={(e) => {
//             e.preventDefault();
//             setDragging(true);
//           }}
//           onDragLeave={() => setDragging(false)}
//           onDrop={handleDrop}
//         >
//           <input
//             ref={fileInputRef}
//             type="file"
//             accept=".xlsx,.xls,.csv"
//             style={{ display: "none" }}
//             onChange={handleFileChange}
//           />
//           <div style={styles.dropIcon}>📄</div>
//           <p style={styles.dropTitle}>
//             {fileName || "Drop your Excel file here"}
//           </p>
//           <p style={styles.dropSub}>
//             {rows.length
//               ? `${rows.length} rows loaded · click to change`
//               : "or click to browse · .xlsx, .xls, .csv"}
//           </p>
//         </div>

//         {/* user_id config */}
//         {rows.length > 0 && (
//           <div style={styles.configRow}>
//             <label style={styles.configLabel}>user_id value:</label>
//             <input
//               type="number"
//               min={1}
//               value={userId}
//               onChange={(e) => setUserId(parseInt(e.target.value) || 1)}
//               style={styles.input}
//             />
//           </div>
//         )}

//         {/* Preview Table */}
//         {rows.length > 0 && (
//           <div style={styles.section}>
//             <div style={styles.sectionHeader}>
//               <span style={styles.sectionLabel}>Preview</span>
//               <span style={styles.badge}>{rows.length} rows</span>
//             </div>
//             <div style={styles.tableWrapper}>
//               <table style={styles.table}>
//                 <thead>
//                   <tr>
//                     {[...headers, "user_id"].map((h) => (
//                       <th key={h} style={styles.th}>
//                         {h}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {previewRows.map((row, i) => (
//                     <tr key={i}>
//                       {headers.map((h) => (
//                         <td key={h} style={styles.td}>
//                           {String(row[h])}
//                         </td>
//                       ))}
//                       <td style={styles.td}>{userId}</td>
//                     </tr>
//                   ))}
//                   {rows.length > 5 && (
//                     <tr>
//                       <td
//                         colSpan={headers.length + 1}
//                         style={{
//                           ...styles.td,
//                           color: "#888",
//                           fontStyle: "italic",
//                         }}
//                       >
//                         ... and {rows.length - 5} more rows
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         )}

//         {/* PHP Output */}
//         {rows.length > 0 && (
//           <div style={styles.section}>
//             <div style={styles.sectionHeader}>
//               <span style={styles.sectionLabel}>PHP array output</span>
//               <div style={styles.btnGroup}>
//                 {copied && <span style={styles.copiedMsg}>Copied!</span>}
//                 <button style={styles.btn} onClick={handleCopy}>
//                   Copy PHP
//                 </button>
//                 <button style={styles.btnSuccess} onClick={handleDownload}>
//                   Download .txt
//                 </button>
//                 <button style={styles.btnOutline} onClick={handleDownloadJSON}>
//                   Download .json
//                 </button>
//               </div>
//             </div>
//             <pre style={styles.codeBlock}>{phpOutput}</pre>
//           </div>
//         )}

//         {/* JS Array Preview */}
//         {rows.length > 0 && (
//           <div style={styles.section}>
//             <div style={styles.sectionHeader}>
//               <span style={styles.sectionLabel}>
//                 JavaScript array (console)
//               </span>
//             </div>
//             <pre style={styles.codeBlock}>
//               {JSON.stringify(buildArray(), null, 2)}
//             </pre>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// const styles = {
//   page: {
//     minHeight: "100vh",
//     background: "#f5f5f0",
//     padding: "2rem 1rem",
//     fontFamily: "'Segoe UI', system-ui, sans-serif",
//   },
//   container: {
//     maxWidth: 780,
//     margin: "0 auto",
//   },
//   header: {
//     marginBottom: "1.5rem",
//   },
//   title: {
//     fontSize: 26,
//     fontWeight: 600,
//     margin: "0 0 6px",
//     color: "#111",
//   },
//   subtitle: {
//     fontSize: 14,
//     color: "#666",
//     margin: 0,
//   },
//   code: {
//     background: "#e8e8e0",
//     padding: "1px 5px",
//     borderRadius: 4,
//     fontFamily: "monospace",
//     fontSize: 13,
//   },
//   dropZone: {
//     border: "1.5px dashed #bbb",
//     borderRadius: 12,
//     padding: "2.5rem 1.5rem",
//     textAlign: "center",
//     background: "#fff",
//     cursor: "pointer",
//     transition: "border-color 0.2s, background 0.2s",
//     marginBottom: "1rem",
//   },
//   dropZoneActive: {
//     borderColor: "#185FA5",
//     background: "#E6F1FB",
//   },
//   dropIcon: {
//     fontSize: 32,
//     marginBottom: 8,
//   },
//   dropTitle: {
//     fontSize: 15,
//     fontWeight: 500,
//     color: "#111",
//     margin: "0 0 4px",
//   },
//   dropSub: {
//     fontSize: 13,
//     color: "#888",
//     margin: 0,
//   },
//   configRow: {
//     display: "flex",
//     alignItems: "center",
//     gap: 10,
//     marginBottom: "1rem",
//   },
//   configLabel: {
//     fontSize: 13,
//     color: "#555",
//   },
//   input: {
//     width: 80,
//     padding: "5px 10px",
//     fontSize: 13,
//     border: "1px solid #ccc",
//     borderRadius: 6,
//     background: "#fff",
//     color: "#111",
//   },
//   section: {
//     marginBottom: "1.5rem",
//   },
//   sectionHeader: {
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: 8,
//   },
//   sectionLabel: {
//     fontSize: 11,
//     fontWeight: 600,
//     textTransform: "uppercase",
//     letterSpacing: "0.08em",
//     color: "#999",
//   },
//   badge: {
//     background: "#E6F1FB",
//     color: "#185FA5",
//     fontSize: 11,
//     fontWeight: 500,
//     padding: "2px 8px",
//     borderRadius: 10,
//   },
//   btnGroup: {
//     display: "flex",
//     gap: 6,
//     alignItems: "center",
//   },
//   btn: {
//     padding: "6px 14px",
//     fontSize: 12,
//     fontWeight: 500,
//     border: "1px solid #ccc",
//     borderRadius: 6,
//     background: "#042C53",
//     color: "#E6F1FB",
//     cursor: "pointer",
//   },
//   btnSuccess: {
//     padding: "6px 14px",
//     fontSize: 12,
//     fontWeight: 500,
//     border: "1px solid #3B6D11",
//     borderRadius: 6,
//     background: "#173404",
//     color: "#EAF3DE",
//     cursor: "pointer",
//   },
//   btnOutline: {
//     padding: "6px 14px",
//     fontSize: 12,
//     fontWeight: 500,
//     border: "1px solid #ccc",
//     borderRadius: 6,
//     background: "#fff",
//     color: "#333",
//     cursor: "pointer",
//   },
//   copiedMsg: {
//     fontSize: 12,
//     color: "#3B6D11",
//     fontWeight: 500,
//   },
//   tableWrapper: {
//     background: "#fff",
//     border: "1px solid #e0e0d8",
//     borderRadius: 10,
//     overflow: "auto",
//   },
//   table: {
//     width: "100%",
//     borderCollapse: "collapse",
//     fontSize: 13,
//   },
//   th: {
//     textAlign: "left",
//     padding: "8px 12px",
//     fontWeight: 500,
//     fontSize: 12,
//     color: "#666",
//     borderBottom: "1px solid #e8e8e0",
//     background: "#fafaf8",
//   },
//   td: {
//     padding: "7px 12px",
//     borderBottom: "1px solid #f0f0e8",
//     color: "#111",
//   },
//   codeBlock: {
//     background: "#1e1e1e",
//     color: "#d4d4d4",
//     border: "1px solid #333",
//     borderRadius: 8,
//     padding: "1rem",
//     fontFamily: "monospace",
//     fontSize: 12,
//     lineHeight: 1.6,
//     overflowX: "auto",
//     overflowY: "auto",
//     maxHeight: 320,
//     margin: 0,
//     whiteSpace: "pre",
//   },
// };

// ExcelToArray.jsx
// Dependencies: npm install xlsx
// Usage: import ExcelToArray from './ExcelToArray'

import { useState, useRef, useCallback } from "react";
import * as XLSX from "xlsx";

// ─── Date utilities ──────────────────────────────────────────────────────────

/** Detect whether a raw cell value looks like a date string */
function looksLikeDate(val) {
  if (val === "" || val == null || typeof val === "number") return false;
  const s = String(val).trim();
  return (
    /^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(s) ||
    /^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/.test(s) ||
    /^[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4}/.test(s) ||
    /^\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}/.test(s) ||
    (!isNaN(Date.parse(s)) && s.length > 6 && isNaN(Number(s)))
  );
}

/** Convert Excel serial number (e.g. 45123) to yyyy-mm-dd */
function excelSerialToDate(serial) {
  const utcDays = Math.floor(serial - 25569);
  const d = new Date(utcDays * 86400 * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Format any date-like value to yyyy-mm-dd */
function formatDate(val) {
  if (val === "" || val == null) return "";
  // Excel serial numbers come through as numbers
  if (typeof val === "number") {
    return val > 25569 && val < 100000 ? excelSerialToDate(val) : String(val);
  }
  const s = String(val).trim();
  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  return s;
}

/** Auto-detect date columns by sampling up to 10 rows */
function detectDateColumns(data, headers) {
  const result = {};
  headers.forEach((h) => {
    const sample = data
      .slice(0, 10)
      .map((r) => r[h])
      .filter((v) => v !== "");
    const hits = sample.filter((v) => looksLikeDate(v)).length;
    result[h] = sample.length > 0 && hits / sample.length >= 0.6;
  });
  return result;
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function ExcelToArray() {
  const [rows, setRows] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);

  const [colMap, setColMap] = useState({}); // { origKey: outputKey }
  const [colInclude, setColInclude] = useState({}); // { origKey: bool }
  const [colIsDate, setColIsDate] = useState({}); // { origKey: bool }

  const [uidKey, setUidKey] = useState("user_id");
  const [uidVal, setUidVal] = useState(1);
  const [uidInclude, setUidInclude] = useState(true);

  const fileInputRef = useRef(null);

  const processFile = useCallback((file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      // cellDates:false keeps dates as serials/strings so we control formatting
      const wb = XLSX.read(e.target.result, {
        type: "binary",
        cellDates: false,
      });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(ws, { defval: "" });
      if (!data.length) return;

      const hdrs = Object.keys(data[0]);
      const map = {};
      const inc = {};
      hdrs.forEach((h) => {
        map[h] = h.toLowerCase().replace(/\s+/g, "_");
        inc[h] = true;
      });

      setHeaders(hdrs);
      setRows(data);
      setColMap(map);
      setColInclude(inc);
      setColIsDate(detectDateColumns(data, hdrs));
      setFileName(file.name);
    };
    reader.readAsBinaryString(file);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    processFile(e.dataTransfer.files[0]);
  };

  const activeHeaders = headers.filter((h) => colInclude[h]);

  const getCellValue = (h, raw) =>
    colIsDate[h] ? formatDate(raw) : String(raw);

  const buildArray = () =>
    rows.map((row) => {
      const obj = {};
      activeHeaders.forEach((h) => {
        obj[colMap[h] || h] = getCellValue(h, row[h]);
      });
      if (uidInclude) obj[uidKey || "user_id"] = uidVal;
      return obj;
    });

  const buildPhpString = () => {
    const arr = buildArray();
    const lines = ["["];
    arr.forEach((item, i) => {
      lines.push("    [");
      Object.entries(item).forEach(([k, v]) => {
        if (typeof v === "number") {
          lines.push(`        '${k}' => ${v},`);
        } else {
          lines.push(`        '${k}' => '${String(v).replace(/'/g, "\\'")}',`);
        }
      });
      lines.push("    ]" + (i < arr.length - 1 ? "," : ""));
    });
    lines.push("]");
    return lines.join("\n");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(buildPhpString()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const dl = (content, filename, type) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = filename;
    a.click();
  };

  const previewRows = rows.slice(0, 5);
  const displayHeaders = activeHeaders
    .map((h) => colMap[h] || h)
    .concat(uidInclude ? [uidKey || "user_id"] : []);

  const dateCols = headers.filter((h) => colIsDate[h]);

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={s.header}>
          <h1 style={s.title}>Excel → PHP Array</h1>
          <p style={s.subtitle}>
            Upload a spreadsheet · rename columns · dates auto-format to{" "}
            <code style={s.code}>yyyy-mm-dd</code>
          </p>
        </div>

        {/* Drop Zone */}
        <div
          style={{ ...s.dropZone, ...(dragging ? s.dropZoneActive : {}) }}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            style={{ display: "none" }}
            onChange={(e) => processFile(e.target.files[0])}
          />
          <div style={{ fontSize: 28, marginBottom: 6 }}>📄</div>
          <p style={s.dropTitle}>{fileName || "Drop your Excel file here"}</p>
          <p style={s.dropSub}>
            {rows.length
              ? `${rows.length} rows · click to change`
              : "or click to browse · .xlsx .xls .csv"}
          </p>
        </div>

        {/* Date detection notice */}
        {dateCols.length > 0 && (
          <div style={s.dateNotice}>
            <span style={s.dateNoticeIcon}>📅</span>
            <span>
              Date columns auto-detected:{" "}
              {dateCols
                .map((h) => (
                  <code key={h} style={s.code}>
                    {colMap[h] || h}
                  </code>
                ))
                .reduce(
                  (acc, el, i) => (i === 0 ? [el] : [...acc, ", ", el]),
                  [],
                )}{" "}
              — formatted as <code style={s.code}>yyyy-mm-dd</code>. Toggle the
              type button to override.
            </span>
          </div>
        )}

        {rows.length > 0 && (
          <>
            {/* ── Column Mapper ── */}
            <div style={s.card}>
              <div style={s.cardHead}>
                <span style={s.sectionLabel}>Column mapping</span>
                <span style={s.badge}>{headers.length} columns</span>
              </div>

              {/* header row */}
              <div
                style={{
                  ...s.mapGrid,
                  padding: "6px 14px",
                  background: "#fafaf8",
                  borderBottom: "0.5px solid #e0e0d8",
                }}
              >
                <span style={s.colHdr}>Original</span>
                <span />
                <span style={s.colHdr}>Output key</span>
                <span style={{ ...s.colHdr, textAlign: "center" }}>Type</span>
                <span style={{ ...s.colHdr, textAlign: "center" }}>
                  Include
                </span>
              </div>

              {headers.map((h) => (
                <div
                  key={h}
                  style={{
                    ...s.mapGrid,
                    padding: "8px 14px",
                    borderBottom: "0.5px solid #f0f0e8",
                    opacity: colInclude[h] ? 1 : 0.4,
                    transition: "opacity .2s",
                  }}
                >
                  <span style={s.origCol} title={h}>
                    {h}
                  </span>
                  <span style={s.arrow}>→</span>
                  <input
                    style={s.colInput}
                    value={colMap[h] ?? ""}
                    disabled={!colInclude[h]}
                    onChange={(e) =>
                      setColMap((prev) => ({ ...prev, [h]: e.target.value }))
                    }
                  />
                  {/* Type badge: date ↔ text */}
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <button
                      style={
                        colIsDate[h] ? s.dateBadgeActive : s.dateBadgeInactive
                      }
                      title={
                        colIsDate[h]
                          ? "Date formatting ON — click to disable"
                          : "Click to enable date formatting"
                      }
                      onClick={() =>
                        setColIsDate((prev) => ({ ...prev, [h]: !prev[h] }))
                      }
                    >
                      {colIsDate[h] ? "📅 date" : "text"}
                    </button>
                  </div>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <Toggle
                      on={colInclude[h]}
                      onToggle={() =>
                        setColInclude((prev) => ({ ...prev, [h]: !prev[h] }))
                      }
                    />
                  </div>
                </div>
              ))}

              {/* user_id row */}
              <div
                style={{
                  ...s.mapGrid,
                  padding: "10px 14px",
                  borderTop: "0.5px solid #e0e0d8",
                  background: "#fafaf8",
                  opacity: uidInclude ? 1 : 0.4,
                  transition: "opacity .2s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 12, color: "#888" }}>
                    user_id key:
                  </span>
                  <input
                    style={{ ...s.colInput, width: 110 }}
                    value={uidKey}
                    disabled={!uidInclude}
                    onChange={(e) => setUidKey(e.target.value)}
                  />
                </div>
                <span />
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 12, color: "#888" }}>value:</span>
                  <input
                    type="number"
                    min={1}
                    style={{ ...s.colInput, width: 72 }}
                    value={uidVal}
                    disabled={!uidInclude}
                    onChange={(e) => setUidVal(parseInt(e.target.value) || 1)}
                  />
                </div>
                <span />
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Toggle
                    on={uidInclude}
                    onToggle={() => setUidInclude((v) => !v)}
                  />
                </div>
              </div>
            </div>

            {/* ── Preview Table ── */}
            <div style={s.card}>
              <div style={s.cardHead}>
                <span style={s.sectionLabel}>
                  Preview &nbsp;<span style={s.badge}>{rows.length} rows</span>
                </span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={s.table}>
                  <thead>
                    <tr>
                      {displayHeaders.map((h) => (
                        <th key={h} style={s.th}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((row, i) => (
                      <tr key={i}>
                        {activeHeaders.map((h) => {
                          const v = getCellValue(h, row[h]);
                          return (
                            <td
                              key={h}
                              style={
                                colIsDate[h] && v
                                  ? { ...s.td, ...s.dateCell }
                                  : s.td
                              }
                            >
                              {v}
                            </td>
                          );
                        })}
                        {uidInclude && <td style={s.td}>{uidVal}</td>}
                      </tr>
                    ))}
                    {rows.length > 5 && (
                      <tr>
                        <td
                          colSpan={displayHeaders.length}
                          style={{
                            ...s.td,
                            color: "#aaa",
                            fontStyle: "italic",
                          }}
                        >
                          … and {rows.length - 5} more rows
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── PHP Output ── */}
            <div style={s.card}>
              <div style={s.cardHead}>
                <span style={s.sectionLabel}>PHP array output</span>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  {copied && (
                    <span
                      style={{
                        fontSize: 12,
                        color: "#3B6D11",
                        fontWeight: 500,
                      }}
                    >
                      Copied!
                    </span>
                  )}
                  <button style={s.btnBlue} onClick={handleCopy}>
                    Copy PHP
                  </button>
                  <button
                    style={s.btnGreen}
                    onClick={() =>
                      dl(buildPhpString(), "output_array.txt", "text/plain")
                    }
                  >
                    Download .txt
                  </button>
                  <button
                    style={s.btnOutline}
                    onClick={() =>
                      dl(
                        JSON.stringify(buildArray(), null, 2),
                        "output_array.json",
                        "application/json",
                      )
                    }
                  >
                    Download .json
                  </button>
                </div>
              </div>
              <pre style={s.codeBlock}>{buildPhpString()}</pre>
            </div>

            {/* ── JSON Output ── */}
            <div style={s.card}>
              <div style={s.cardHead}>
                <span style={s.sectionLabel}>JavaScript array (JSON)</span>
              </div>
              <pre style={s.codeBlock}>
                {JSON.stringify(buildArray(), null, 2)}
              </pre>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Toggle ──────────────────────────────────────────────────────────────────
function Toggle({ on, onToggle }) {
  return (
    <button
      onClick={onToggle}
      style={{
        width: 34,
        height: 20,
        borderRadius: 10,
        border: "none",
        cursor: "pointer",
        background: on ? "#1D9E75" : "#ccc",
        position: "relative",
        transition: "background .2s",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: on ? 15 : 3,
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: "#fff",
          transition: "left .2s",
        }}
      />
    </button>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = {
  page: {
    minHeight: "100vh",
    background: "#f5f5f0",
    padding: "2rem 1rem",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  container: { maxWidth: 860, margin: "0 auto" },
  header: { marginBottom: "1.25rem" },
  title: { fontSize: 26, fontWeight: 600, margin: "0 0 6px", color: "#111" },
  subtitle: { fontSize: 14, color: "#666", margin: 0 },
  code: {
    background: "#e8e8e0",
    padding: "1px 5px",
    borderRadius: 4,
    fontFamily: "monospace",
    fontSize: 13,
  },
  dropZone: {
    border: "1.5px dashed #bbb",
    borderRadius: 12,
    padding: "2rem 1.5rem",
    textAlign: "center",
    background: "#fff",
    cursor: "pointer",
    transition: "border-color .2s, background .2s",
    marginBottom: "1rem",
  },
  dropZoneActive: { borderColor: "#185FA5", background: "#E6F1FB" },
  dropTitle: {
    fontSize: 15,
    fontWeight: 500,
    color: "#111",
    margin: "0 0 4px",
  },
  dropSub: { fontSize: 13, color: "#888", margin: 0 },
  dateNotice: {
    display: "flex",
    alignItems: "flex-start",
    gap: 8,
    background: "#FAEEDA",
    border: "0.5px solid #FAC775",
    borderRadius: 8,
    padding: "10px 14px",
    marginBottom: "1rem",
    fontSize: 13,
    color: "#633806",
    lineHeight: 1.5,
  },
  dateNoticeIcon: { fontSize: 16, flexShrink: 0, marginTop: 1 },
  card: {
    background: "#fff",
    border: "0.5px solid #e0e0d8",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: "1.25rem",
  },
  cardHead: {
    padding: "10px 14px",
    borderBottom: "0.5px solid #e0e0d8",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#fafaf8",
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#999",
  },
  badge: {
    background: "#E6F1FB",
    color: "#0C447C",
    fontSize: 11,
    fontWeight: 500,
    padding: "2px 8px",
    borderRadius: 10,
  },
  mapGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 24px 1fr 90px 72px",
    alignItems: "center",
    gap: 8,
  },
  colHdr: {
    fontSize: 11,
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#aaa",
  },
  origCol: {
    fontSize: 13,
    color: "#666",
    fontFamily: "monospace",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  arrow: { fontSize: 13, color: "#bbb", textAlign: "center" },
  colInput: {
    width: "100%",
    padding: "5px 8px",
    fontSize: 13,
    border: "0.5px solid #ccc",
    borderRadius: 6,
    background: "#fff",
    color: "#111",
    fontFamily: "monospace",
    boxSizing: "border-box",
  },
  dateBadgeActive: {
    display: "inline-flex",
    alignItems: "center",
    gap: 3,
    padding: "3px 8px",
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 500,
    cursor: "pointer",
    border: "none",
    background: "#FAEEDA",
    color: "#633806",
    whiteSpace: "nowrap",
  },
  dateBadgeInactive: {
    display: "inline-flex",
    alignItems: "center",
    gap: 3,
    padding: "3px 8px",
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 500,
    cursor: "pointer",
    border: "0.5px solid #ddd",
    background: "#f5f5f0",
    color: "#aaa",
    whiteSpace: "nowrap",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13,
    tableLayout: "fixed",
  },
  th: {
    textAlign: "left",
    padding: "8px 12px",
    fontWeight: 500,
    fontSize: 12,
    color: "#666",
    borderBottom: "0.5px solid #e8e8e0",
    background: "#fafaf8",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "7px 12px",
    borderBottom: "0.5px solid #f0f0e8",
    color: "#111",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  dateCell: { color: "#185FA5", fontFamily: "monospace", fontSize: 12 },
  codeBlock: {
    background: "#1e1e1e",
    color: "#d4d4d4",
    padding: "1rem 14px",
    fontFamily: "monospace",
    fontSize: 12,
    lineHeight: 1.6,
    overflowX: "auto",
    overflowY: "auto",
    maxHeight: 300,
    margin: 0,
    whiteSpace: "pre",
  },
  btnBlue: {
    padding: "5px 12px",
    fontSize: 12,
    fontWeight: 500,
    border: "1px solid #042C53",
    borderRadius: 6,
    background: "#042C53",
    color: "#E6F1FB",
    cursor: "pointer",
  },
  btnGreen: {
    padding: "5px 12px",
    fontSize: 12,
    fontWeight: 500,
    border: "1px solid #173404",
    borderRadius: 6,
    background: "#173404",
    color: "#EAF3DE",
    cursor: "pointer",
  },
  btnOutline: {
    padding: "5px 12px",
    fontSize: 12,
    fontWeight: 500,
    border: "1px solid #ccc",
    borderRadius: 6,
    background: "#fff",
    color: "#333",
    cursor: "pointer",
  },
};
