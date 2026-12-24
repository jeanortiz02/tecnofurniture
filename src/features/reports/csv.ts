/** Una celda que empieza como fórmula se neutraliza: Excel no debe ejecutar nada. */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;

export const toCsv = (rows: string[][]) => "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n");
