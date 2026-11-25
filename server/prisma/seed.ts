import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcrypt";
import { PrismaClient } from "../generated/prisma/client.ts";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required.");

const passwords = {
  admin: process.env.SEED_ADMIN_PASSWORD,
  lecturer: process.env.SEED_LECTURER_PASSWORD,
  student: process.env.SEED_STUDENT_PASSWORD,
};

for (const [role, password] of Object.entries(passwords)) {
  if (!password || password.length < 8) {
    throw new Error(`SEED_${role.toUpperCase()}_PASSWORD must be set and at least 8 characters.`);
  }
}


const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

const day = (offset: number) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
};

const atUTC = (dayOffset: number, hour: number, minute = 0) => {
  const date = day(dayOffset);
  date.setUTCHours(hour, minute, 0, 0);
  return date;
};

const lectureDate = (offset: number) => day(offset);

async function main() {
  const [adminHash, lecturerHash, studentHash] = await Promise.all([
    hash(passwords.admin!, 12),
    hash(passwords.lecturer!, 12),
    hash(passwords.student!, 12),
  ]);

  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: { fullName: "مدير النظام", role: "admin", passwordHash: adminHash },
    create: {
      username: "admin",
      fullName: "مدير النظام",
      role: "admin",
      passwordHash: adminHash,
    },
  });

  const lecturerSpecs = [
    ["lecturer1", "د. عمر حسن"],
    ["lecturer2", "أ. سارة عبد الرحمن"],
    ["lecturer3", "م. محمد الطيب"],
  ] as const;

  const lecturers = await Promise.all(
    lecturerSpecs.map(([username, fullName]) =>
      prisma.user.upsert({
        where: { username },
        update: { fullName, role: "lecturer", passwordHash: lecturerHash },
        create: { username, fullName, role: "lecturer", passwordHash: lecturerHash },
      }),
    ),
  );

  const studentSpecs = [
    ["student1", "أحمد علي"],
    ["student2", "فاطمة محمد"],
    ["student3", "خالد إبراهيم"],
    ["student4", "مريم عبد الله"],
    ["student5", "يوسف إسماعيل"],
    ["student6", "آمنة عثمان"],
    ["student7", "عبد الرحمن أحمد"],
    ["student8", "سلمى حسن"],
    ["student9", "مصعب عمر"],
    ["student10", "نور الهدى علي"],
    ["student11", "عبد الله النور"],
    ["student12", "رنا خالد"],
  ] as const;

  const students = await Promise.all(
    studentSpecs.map(([username, fullName]) =>
      prisma.user.upsert({
        where: { username },
        update: { fullName, role: "student", passwordHash: studentHash },
        create: { username, fullName, role: "student", passwordHash: studentHash },
      }),
    ),
  );

  const courseSpecs = [
    { code: "CS301", name: "نظم قواعد البيانات", lecturer: 0 },
    { code: "CS302", name: "هندسة البرمجيات", lecturer: 0 },
    { code: "CS201", name: "هياكل البيانات والخوارزميات", lecturer: 1 },
    { code: "CS305", name: "شبكات الحاسوب", lecturer: 1 },
    { code: "MATH201", name: "الرياضيات المتقطعة", lecturer: 2 },
    { code: "CS310", name: "تطوير تطبيقات الويب", lecturer: 2 },
  ] as const;

  const courses = await Promise.all(
    courseSpecs.map(({ code, name, lecturer }) =>
      prisma.course.upsert({
        where: { code },
        update: { name, lecturerId: lecturers[lecturer].id },
        create: { code, name, lecturerId: lecturers[lecturer].id },
      }),
    ),
  );

  await prisma.$transaction([
    prisma.refreshToken.deleteMany(),
    prisma.attendance.deleteMany(),
    prisma.submission.deleteMany(),
    prisma.assignment.deleteMany(),
    prisma.material.deleteMany(),
    prisma.announcement.deleteMany(),
    prisma.lecture.deleteMany(),
    prisma.enrollment.deleteMany(),
  ]);

  const enrollmentRows: { studentId: number; courseId: number }[] = [];
  courses.forEach((course, courseIndex) => {
    for (let i = 0; i < 6; i++) {
      const student = students[(courseIndex * 2 + i) % students.length];
      enrollmentRows.push({ studentId: student.id, courseId: course.id });
    }
  });
  await prisma.enrollment.createMany({ data: enrollmentRows, skipDuplicates: true });

  const lectureTopics = [
    ["مقدمة ومفاهيم أساسية", "النموذج العلائقي", "التطبيع وقواعد البيانات"],
    ["مقدمة في هندسة البرمجيات", "جمع المتطلبات وتحليلها", "تصميم الأنظمة"],
    ["تحليل التعقيد", "القوائم والمكدسات والطوابير", "الأشجار والرسوم البيانية"],
    ["مفاهيم الشبكات", "نموذج OSI وTCP/IP", "التوجيه والعنونة"],
    ["المنطق والقضايا", "المجموعات والعلاقات", "الاستقراء الرياضي"],
    ["أساسيات HTTP", "واجهات React", "ربط الواجهة بقاعدة البيانات"],
  ];

  const lecturesByCourse: { id: number; courseId: number; offset: number }[][] = [];
  for (let c = 0; c < courses.length; c++) {
    const course = courses[c];
    const offsets = [-7, -2, 1, 4, 8];
    const created = [];
    for (let i = 0; i < offsets.length; i++) {
      const offset = offsets[i];
      const online = c === 5 && i === 2;
      const hybrid = c === 3 && i === 3;
      const lecture = await prisma.lecture.create({
        data: {
          courseId: course.id,
          date: lectureDate(offset),
          startTime: ["08:00", "10:00", "12:00", "14:00", "16:00"][c % 5],
          endTime: ["10:00", "12:00", "14:00", "16:00", "18:00"][c % 5],
          room: online ? null : `القاعة ${["أ1", "ب2", "ج1"][c % 3]}`,
          onlineUrl: online || hybrid ? "https://meet.google.com/abc-defg-hij" : null,
          status: c === 1 && i === 1 ? "moved" : c === 4 && i === 0 ? "cancelled" : "scheduled",
          topic: lectureTopics[c][i % lectureTopics[c].length],
          description: "يرجى الحضور في الموعد المحدد وإحضار material المحاضرة السابقة.",
          updatedAt: atUTC(offset, 18, 15),
        },
      });
      created.push({ id: lecture.id, courseId: course.id, offset });
    }
    lecturesByCourse.push(created);
  }

  await prisma.announcement.createMany({
    data: [
      {
        title: "مرحباً بكم في منصة منارة",
        body: "أهلاً بكم في الفصل الدراسي. يمكنكم متابعة الإعلانات والجداول والملفات والواجبات من المنصة.",
        audience: "general",
        authorId: admin.id,
        createdAt: atUTC(-1, 8),
      },
      {
        title: "إرشادات استخدام المنصة",
        body: "يرجى مراجعة الجدول أسبوعياً، والانتباه إلى حالة المحاضرة وآخر وقت للتحديث.",
        audience: "general",
        authorId: admin.id,
        createdAt: atUTC(-2, 10),
      },
    ],
  });

  for (let c = 0; c < courses.length; c++) {
    const course = courses[c];
    const lecturer = lecturers[courseSpecs[c].lecturer];
    await prisma.announcement.create({
      data: {
        title: `خطة الأسبوع - ${course.code}`,
        body: `سنغطي هذا الأسبوع موضوع: ${lectureTopics[c][1]}. يرجى الاطلاع على الملفات المرفقة قبل المحاضرة.`,
        audience: "course",
        courseId: course.id,
        authorId: lecturer.id,
        createdAt: atUTC(-1, 9 + c),
      },
    });
  }

  await prisma.announcement.create({
    data: {
      title: "تذكير بتسليم الواجب",
      body: "يرجى التأكد من رفع الملف الصحيح قبل الموعد النهائي.",
      audience: "personal",
      recipientId: students[0].id,
      authorId: lecturers[0].id,
      createdAt: atUTC(0, 7),
    },
  });

  const materialsByCourse: { id: number; courseId: number }[][] = [];
  for (let c = 0; c < courses.length; c++) {
    const course = courses[c];
    const lecturer = lecturers[courseSpecs[c].lecturer];
    const lecture = lecturesByCourse[c][1];
    const rows = await Promise.all([
      prisma.material.create({
        data: {
          title: `ملزمة ${course.code} - المحاضرة الثانية`,
          courseId: course.id,
          lectureId: lecture.id,
          fileName: `${course.code.toLowerCase()}-lecture-02.pdf`,
          storedName: `seed/${course.code.toLowerCase()}-lecture-02.pdf`,
          fileSize: 524288 + c * 1024,
          uploadedById: lecturer.id,
          createdAt: atUTC(-2, 12),
        },
      }),
      prisma.material.create({
        data: {
          title: `مرجع مقرر ${course.code}`,
          courseId: course.id,
          lectureId: null,
          fileName: `${course.code.toLowerCase()}-reference.pdf`,
          storedName: `seed/${course.code.toLowerCase()}-reference.pdf`,
          fileSize: 1048576 + c * 2048,
          uploadedById: lecturer.id,
          createdAt: atUTC(-5, 11),
        },
      }),
    ]);
    materialsByCourse.push(rows.map((row) => ({ id: row.id, courseId: course.id })));
  }

  const assignmentsByCourse: { id: number; courseId: number }[][] = [];
  for (let c = 0; c < courses.length; c++) {
    const course = courses[c];
    const lecturer = lecturers[courseSpecs[c].lecturer];
    const rows = await Promise.all([
      prisma.assignment.create({
        data: {
          title: `الواجب الأول: مفاهيم ${course.code}`,
          description: "أجب عن الأسئلة المرفقة في ملف PDF، مع كتابة الاسم والرقم الجامعي.",
          courseId: course.id,
          dueAt: atUTC(5 + c, 20),
          authorId: lecturer.id,
          createdAt: atUTC(-4, 9),
        },
      }),
      prisma.assignment.create({
        data: {
          title: `مشروع قصير: تطبيقات ${course.code}`,
          description: "سلّم تقريراً مختصراً يوضح خطوات الحل والنتائج.",
          courseId: course.id,
          dueAt: atUTC(14 + c, 20),
          authorId: lecturer.id,
          createdAt: atUTC(-1, 9),
        },
      }),
    ]);
    assignmentsByCourse.push(rows);
  }

  for (let c = 0; c < courses.length; c++) {
    const assignment = assignmentsByCourse[c][0];
    for (let i = 0; i < 3; i++) {
      const student = students[(c * 2 + i) % students.length];
      const enrolled = enrollmentRows.some(
        (row) => row.courseId === courses[c].id && row.studentId === student.id,
      );
      if (!enrolled) continue;

      await prisma.submission.create({
        data: {
          assignmentId: assignment.id,
          studentId: student.id,
          fileName: `${student.username}-${courses[c].code.toLowerCase()}-assignment-01.pdf`,
          storedName: `seed/submissions/${student.username}-${courses[c].code.toLowerCase()}-assignment-01.pdf`,
          fileSize: 180000 + i * 12000,
          submittedAt: atUTC(-1 + i, 8 + i),
        },
      });
    }
  }

  for (let c = 0; c < courses.length; c++) {
    const lecture = lecturesByCourse[c][1];
    const enrolledStudents = enrollmentRows
      .filter((row) => row.courseId === courses[c].id)
      .map((row) => row.studentId);

    const present = enrolledStudents.filter((_, index) => index % 3 !== 1);
    await prisma.attendance.createMany({
      data: present.map((studentId) => ({ lectureId: lecture.id, studentId })),
      skipDuplicates: true,
    });
  }

  console.log("Manara database seeded successfully.");
  console.log(`Users: 1 admin, ${lecturers.length} lecturers, ${students.length} students`);
  console.log(`Courses: ${courses.length}; lectures: ${lecturesByCourse.flat().length}`);
  console.log("Each course has enrollments, announcements, materials and assignments.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
