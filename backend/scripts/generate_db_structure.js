const path = require('path');
const fs = require('fs');
const ExcelJS = require('exceljs');

const databaseName = 'studentRepository';
const outputPath = path.resolve(__dirname, '..', '..', 'student_repository_db_structure.xlsx');

const workbook = new ExcelJS.Workbook();
workbook.creator = 'Codex';
workbook.lastModifiedBy = 'Codex';
workbook.created = new Date();
workbook.modified = new Date();

const sheet = workbook.addWorksheet('Sheet1', {
  views: [{ state: 'frozen', ySplit: 4 }],
});

sheet.properties.defaultRowHeight = 20;
sheet.columns = [
  { width: 28 }, // Column Name
  { width: 24 }, // Data Type
  { width: 12 }, // Nullable
  { width: 13 }, // Primary Key
  { width: 22 }, // Foreign Key
  { width: 46 }, // Meaning of the Field
  { width: 16 }, // Sensitive Data
  { width: 34 }, // Sample Data
];

const thinBorder = {
  top: { style: 'thin', color: { argb: 'FFB7C0D0' } },
  left: { style: 'thin', color: { argb: 'FFB7C0D0' } },
  bottom: { style: 'thin', color: { argb: 'FFB7C0D0' } },
  right: { style: 'thin', color: { argb: 'FFB7C0D0' } },
};

const sectionLabelStyle = {
  font: { bold: true, color: { argb: 'FF1F2937' } },
  fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAF2F8' } },
  alignment: { vertical: 'middle', wrapText: true },
  border: thinBorder,
};

const sectionValueStyle = {
  font: { color: { argb: 'FF111827' } },
  fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFDFDFD' } },
  alignment: { vertical: 'middle', wrapText: true },
  border: thinBorder,
};

const headerStyle = {
  font: { bold: true, color: { argb: 'FFFFFFFF' } },
  fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } },
  alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
  border: thinBorder,
};

const dataStyle = {
  alignment: { vertical: 'top', wrapText: true },
  border: thinBorder,
};

function styleRow(rowNumber, colStart, colEnd, style) {
  for (let col = colStart; col <= colEnd; col += 1) {
    sheet.getCell(rowNumber, col).style = style;
  }
}

function addSection({ tableName, purpose, fields }) {
  const startRow = sheet.lastRow ? sheet.lastRow.number + 1 : 1;

  const metaRows = [
    ['Database Name', databaseName],
    ['Table Name', tableName],
    ['Purpose of the Table', purpose],
  ];

  metaRows.forEach((values, index) => {
    const row = sheet.addRow(values);
    row.height = 22;
    sheet.getCell(row.number, 1).style = sectionLabelStyle;
    sheet.getCell(row.number, 2).style = sectionValueStyle;
  });

  const headerRow = sheet.addRow([
    'Column Name',
    'Data Type',
    'Nullable',
    'Primary Key',
    'Foreign Key',
    'Meaning of the Field',
    'Sensitive Data',
    'Sample Data',
  ]);
  headerRow.height = 34;
  styleRow(headerRow.number, 1, 8, headerStyle);

  fields.forEach((field) => {
    const row = sheet.addRow([
      field.columnName,
      field.dataType,
      field.nullable,
      field.primaryKey,
      field.foreignKey,
      field.meaning,
      field.sensitiveData,
      field.sampleData,
    ]);
    row.height = 28;
    styleRow(row.number, 1, 8, dataStyle);
  });

  return startRow;
}

addSection({
  tableName: 'Student',
  purpose: 'Stores student accounts, academic profile data, and summary achievement flags',
  fields: [
    {
      columnName: '_id',
      dataType: 'ObjectId',
      nullable: 'No',
      primaryKey: 'Yes',
      foreignKey: '-',
      meaning: 'Unique MongoDB identifier for each student',
      sensitiveData: 'No',
      sampleData: '66b1f9c7e2a1c90f12345678',
    },
    {
      columnName: 'name',
      dataType: 'VARCHAR(255)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Full name of the student',
      sensitiveData: 'Yes',
      sampleData: 'Arun Kumar',
    },
    {
      columnName: 'email',
      dataType: 'VARCHAR(255)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Student login email address',
      sensitiveData: 'Yes',
      sampleData: 'arun.kumar@dces.edu',
    },
    {
      columnName: 'password',
      dataType: 'VARCHAR(255)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Hashed login password stored after registration',
      sensitiveData: 'Yes',
      sampleData: 'hashed_password_value',
    },
    {
      columnName: 'startOfStudy',
      dataType: 'DATE',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Starting month and year of the academic period',
      sensitiveData: 'No',
      sampleData: '2021-07-01',
    },
    {
      columnName: 'endOfStudy',
      dataType: 'DATE',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Ending month and year of the academic period',
      sensitiveData: 'No',
      sampleData: '2025-06-01',
    },
    {
      columnName: 'yearOfStudy',
      dataType: 'VARCHAR(50)',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Display string for the study period used in the UI',
      sensitiveData: 'No',
      sampleData: '2021-07 - 2025-06',
    },
    {
      columnName: 'batch',
      dataType: 'VARCHAR(20)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Student batch label used for grouping and filtering',
      sensitiveData: 'No',
      sampleData: 'P',
    },
    {
      columnName: 'cgpa',
      dataType: 'DECIMAL(4,2)',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Current CGPA of the student',
      sensitiveData: 'No',
      sampleData: '8.45',
    },
    {
      columnName: 'hasInterned',
      dataType: 'BOOLEAN',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Marks whether the student has at least one internship record',
      sensitiveData: 'No',
      sampleData: 'true',
    },
    {
      columnName: 'isPlaced',
      dataType: 'BOOLEAN',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Marks whether the student has at least one placement record',
      sensitiveData: 'No',
      sampleData: 'true',
    },
    {
      columnName: 'internships',
      dataType: 'Array<VARCHAR(255)>',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Stored internship names or labels for quick display',
      sensitiveData: 'No',
      sampleData: '["Infosys Summer Internship"]',
    },
    {
      columnName: 'placements',
      dataType: 'Array<VARCHAR(255)>',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Stored placement names or labels for quick display',
      sensitiveData: 'No',
      sampleData: '["TCS Digital Offer"]',
    },
    {
      columnName: 'courses',
      dataType: 'Array<VARCHAR(255)>',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Completed course titles saved for the student profile',
      sensitiveData: 'No',
      sampleData: '["Python Basics", "SQL for Data Analysis"]',
    },
    {
      columnName: 'achievements',
      dataType: 'Array<ObjectId>',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: 'StudentAchievement._id',
      meaning: 'References uploaded achievement records for the student',
      sensitiveData: 'No',
      sampleData: '["66b1f9c7e2a1c90f12345679"]',
    },
    {
      columnName: 'rollNumber',
      dataType: 'VARCHAR(20)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Unique student roll or register number',
      sensitiveData: 'No',
      sampleData: '2021101001',
    },
    {
      columnName: 'createdAt',
      dataType: 'DATETIME',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Timestamp when the student record was created',
      sensitiveData: 'No',
      sampleData: '2026-06-17 10:30:00',
    },
    {
      columnName: 'otp',
      dataType: 'VARCHAR(10)',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'One-time password used for password reset flow',
      sensitiveData: 'Yes',
      sampleData: '654321',
    },
    {
      columnName: 'otpExpiry',
      dataType: 'DATETIME',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Expiry timestamp for the password reset OTP',
      sensitiveData: 'Yes',
      sampleData: '2026-06-17 10:40:00',
    },
  ],
});

addSection({
  tableName: 'StudentAchievement',
  purpose: 'Stores uploaded internships, placements, courses, achievements, and related attachments',
  fields: [
    {
      columnName: '_id',
      dataType: 'ObjectId',
      nullable: 'No',
      primaryKey: 'Yes',
      foreignKey: '-',
      meaning: 'Unique MongoDB identifier for each achievement entry',
      sensitiveData: 'No',
      sampleData: '66b1f9c7e2a1c90f12345679',
    },
    {
      columnName: 'title',
      dataType: 'VARCHAR(255)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Title of the uploaded achievement or experience',
      sensitiveData: 'No',
      sampleData: 'Summer Internship',
    },
    {
      columnName: 'description',
      dataType: 'TEXT',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Detailed description of the achievement entry',
      sensitiveData: 'No',
      sampleData: 'Worked on internal dashboards and reporting automation',
    },
    {
      columnName: 'fromDate',
      dataType: 'DATE',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Start date of the internship, placement, or activity',
      sensitiveData: 'No',
      sampleData: '2024-05-01',
    },
    {
      columnName: 'toDate',
      dataType: 'DATE',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'End date of the activity, if it has finished',
      sensitiveData: 'No',
      sampleData: '2024-07-31',
    },
    {
      columnName: 'companyName',
      dataType: 'VARCHAR(255)',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Company or organization name, required for internship and placement records',
      sensitiveData: 'No',
      sampleData: 'Infosys',
    },
    {
      columnName: 'shortDescription',
      dataType: 'TEXT',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Short summary shown in cards and reports',
      sensitiveData: 'No',
      sampleData: 'Internship in backend reporting and dashboard automation',
    },
    {
      columnName: 'category',
      dataType: 'VARCHAR(100)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Achievement category such as Internships, Placement, Course, or Activities',
      sensitiveData: 'No',
      sampleData: 'Internships',
    },
    {
      columnName: 'studentId',
      dataType: 'ObjectId',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: 'Student._id',
      meaning: 'References the student who owns the achievement entry',
      sensitiveData: 'No',
      sampleData: '66b1f9c7e2a1c90f12345678',
    },
    {
      columnName: 'file.filename',
      dataType: 'VARCHAR(255)',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Stored attachment file name',
      sensitiveData: 'No',
      sampleData: 'internship_certificate.pdf',
    },
    {
      columnName: 'file.data',
      dataType: 'BLOB',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Binary content of the uploaded attachment',
      sensitiveData: 'Yes',
      sampleData: 'Binary file content',
    },
    {
      columnName: 'file.contentType',
      dataType: 'VARCHAR(100)',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'MIME type of the uploaded attachment',
      sensitiveData: 'No',
      sampleData: 'application/pdf',
    },
    {
      columnName: 'fileType',
      dataType: 'VARCHAR(10)',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Attachment type stored as image or pdf',
      sensitiveData: 'No',
      sampleData: 'pdf',
    },
    {
      columnName: 'createdAt',
      dataType: 'DATETIME',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Timestamp when the achievement entry was created',
      sensitiveData: 'No',
      sampleData: '2026-06-17 10:45:00',
    },
  ],
});

addSection({
  tableName: 'Admin',
  purpose: 'Stores administrator login details and account metadata',
  fields: [
    {
      columnName: '_id',
      dataType: 'ObjectId',
      nullable: 'No',
      primaryKey: 'Yes',
      foreignKey: '-',
      meaning: 'Unique MongoDB identifier for each admin',
      sensitiveData: 'No',
      sampleData: '66b1f9c7e2a1c90f12345680',
    },
    {
      columnName: 'name',
      dataType: 'VARCHAR(255)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Admin full name',
      sensitiveData: 'Yes',
      sampleData: 'Dr. Priya Raman',
    },
    {
      columnName: 'email',
      dataType: 'VARCHAR(255)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Admin login email address',
      sensitiveData: 'Yes',
      sampleData: 'priya.raman@dces.edu',
    },
    {
      columnName: 'emp_no',
      dataType: 'VARCHAR(50)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Unique employee number used for admin registration',
      sensitiveData: 'No',
      sampleData: 'EMP101',
    },
    {
      columnName: 'password',
      dataType: 'VARCHAR(255)',
      nullable: 'No',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Hashed admin password',
      sensitiveData: 'Yes',
      sampleData: 'hashed_password_value',
    },
    {
      columnName: 'createdAt',
      dataType: 'DATETIME',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Timestamp when the admin account was created',
      sensitiveData: 'No',
      sampleData: '2026-06-17 09:30:00',
    },
    {
      columnName: 'role',
      dataType: 'VARCHAR(20)',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Account role, defaults to admin',
      sensitiveData: 'No',
      sampleData: 'admin',
    },
    {
      columnName: 'otp',
      dataType: 'VARCHAR(10)',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'One-time password used for admin password reset flow',
      sensitiveData: 'Yes',
      sampleData: '123456',
    },
    {
      columnName: 'otpExpiry',
      dataType: 'DATETIME',
      nullable: 'Yes',
      primaryKey: 'No',
      foreignKey: '-',
      meaning: 'Expiry timestamp for the admin OTP',
      sensitiveData: 'Yes',
      sampleData: '2026-06-17 09:40:00',
    },
  ],
});

async function main() {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  await workbook.xlsx.writeFile(outputPath);
  console.log(`Workbook written to ${outputPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
