"use client";

import React, { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { supabase } from "@/lib/supabase";
import {
  Search,
  Download,
  Save,
  RotateCcw,
  UserPlus,
  Languages,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  X,
  CalendarCheck,
  Printer,
  Trash2,
  Clock,
} from "lucide-react";

interface TeacherDutyRow {
  teacher_no: number;
  teacher_name: string;
  selected_slots: string[];
}

interface DoctoralDayRow {
  id?: string;
  day_key: string;
  day_kk: string;
  day_ru: string;
  slot_8_12: string;
  slot_12_15: string;
  slot_15_18: string;
  sort_order: number;
}

const DAYS = [
  { key: "mon", kk: "Дүйсенбі", ru: "Понедельник", jsDay: 1 },
  { key: "tue", kk: "Сейсенбі", ru: "Вторник", jsDay: 2 },
  { key: "wed", kk: "Сәрсенбі", ru: "Среда", jsDay: 3 },
  { key: "thu", kk: "Бейсенбі", ru: "Четверг", jsDay: 4 },
  { key: "fri", kk: "Жұма", ru: "Пятница", jsDay: 5 },
  { key: "sat", kk: "Сенбі", ru: "Суббота", jsDay: 6 },
] as const;

const SHIFTS = [
  { code: "1", kk: "1 см. 08:00-13:00", ru: "1 см. 08:00-13:00" },
  { code: "2", kk: "2 см. 13:00-18:00", ru: "2 см. 13:00-18:00" },
] as const;

const INITIAL_TEACHERS_WITH_MARKS: { name: string; slots: string[] }[] = [
  { name: "Тажибаева Уасима Маратовна", slots: ["mon_1"] },
  { name: "Итжанова Назым Байгазиевна", slots: ["mon_1"] },
  { name: "Әбдір Алина Алибекқызы (МООК)", slots: ["mon_1"] },
  { name: "Тлепбергенова Айман Абылкасымовна", slots: ["mon_2"] },
  { name: "Сабыржанова Мереке Сабыржановна", slots: ["tue_1"] },
  { name: "Кикбаева Айнұр Теміржанқызы", slots: ["tue_1"] },
  { name: "Әбділда Дамир Мырзахметұлы (МООК)", slots: ["tue_2", "wed_1"] },
  { name: "Таттимбетова Жибек Омирлановна", slots: ["tue_2"] },
  { name: "Сулейменова Эльвира Айткеновна", slots: ["tue_2"] },
  { name: "Тілеубай Гүлбану Қашқынбайқызы", slots: ["wed_2"] },
  { name: "Джаламова Жанна Барисовна", slots: ["wed_2"] },
  { name: "Дюсембекова Жансая Аканкызы", slots: ["thu_1"] },
  { name: "Имамбек Нурлы Қуатбекқызы (МООК)", slots: ["thu_1", "fri_2"] },
  { name: "Маукеева Айгуль Орынбасарқызы", slots: ["thu_2"] },
  { name: "Ибраева Данара Сабырона", slots: ["thu_2"] },
  { name: "Спанбек Арайлым Нұрланқызы (МООК)", slots: ["thu_2"] },
  { name: "Қайырбек Меруерт Нұрланқызы (МООК)", slots: ["thu_2", "fri_2"] },
  { name: "Темиркулова Гульзада Камысбековна", slots: ["fri_1"] },
  { name: "Сагинтаев Эмиль Барисович", slots: ["fri_1"] },
  { name: "Гунина Екатерина Евгеньевна", slots: ["fri_2"] },
  { name: "Мырзабек Изаура Мухтаровна", slots: ["fri_2"] },
  { name: "Карканова Айгуль Жолдубаевна", slots: ["sat_1"] },
  { name: "Саяхмет Салика Санатовна", slots: ["sat_1"] },
  { name: "Сайлауова Асем Саятқызы (МООК)", slots: ["sat_1"] },
  { name: "Койлыбаева Салтанат Сакпановна", slots: ["sat_2"] },
];

const INITIAL_DOCTORAL_ROWS: DoctoralDayRow[] = [
  {
    day_key: "mon",
    day_kk: "Дүйсенбі",
    day_ru: "Понедельник",
    slot_8_12: "Мезгильбаева З.М.",
    slot_12_15: "1) Лай Чуньлань\n2) Чжан Хаожань",
    slot_15_18: "1) Мауленова Б.С.\n2) Досимқанқызы А",
    sort_order: 1,
  },
  {
    day_key: "tue",
    day_kk: "Сейсенбі",
    day_ru: "Вторник",
    slot_8_12: "Кундахбаева А",
    slot_12_15: "Умбетова А. С.",
    slot_15_18: "1) Худайбердина Д",
    sort_order: 2,
  },
  {
    day_key: "wed",
    day_kk: "Сәрсенбі",
    day_ru: "Среда",
    slot_8_12: "Карканова Айгуль",
    slot_12_15: "1) Ван Хуэй\n2) Хоу На",
    slot_15_18: "Менжулин Роман",
    sort_order: 3,
  },
  {
    day_key: "thu",
    day_kk: "Бейсенбі",
    day_ru: "Четверг",
    slot_8_12: "",
    slot_12_15: "1) Бильдебаева Д.А\n2) Гульнара Дуз-Оглы",
    slot_15_18: "1) Унасбаева Гульжан\n2) Клименко Иван",
    sort_order: 4,
  },
  {
    day_key: "fri",
    day_kk: "Жұма",
    day_ru: "Пятница",
    slot_8_12: "Келдибаева М.Е",
    slot_12_15: "1) Куанышбаева Ш.С\n2) Мамыр С.Д\n3) Кабдулова Г.М.",
    slot_15_18: "1) Рахимжанова Мадина",
    sort_order: 5,
  },
  {
    day_key: "sat",
    day_kk: "Сенбі",
    day_ru: "Суббота",
    slot_8_12: "Айсулу Г",
    slot_12_15: "Бекен Гаухар",
    slot_15_18: "",
    sort_order: 6,
  },
];

function buildDefaultTeachers(): TeacherDutyRow[] {
  return INITIAL_TEACHERS_WITH_MARKS.map((item, idx) => ({
    teacher_no: idx + 1,
    teacher_name: item.name,
    selected_slots: item.slots,
  }));
}

function formatSlotLabel(slotKey: string, kk: boolean): string {
  const [dayKey, shiftCode] = slotKey.split("_");
  const day = DAYS.find((d) => d.key === dayKey);
  const shift = SHIFTS.find((s) => s.code === shiftCode);
  const dayText = day ? (kk ? day.kk : day.ru) : dayKey;
  const shiftText = shift ? (kk ? shift.kk : shift.ru) : `${shiftCode} см.`;
  return `${dayText} (${shiftText})`;
}

export default function DutySchedulePage() {
  const [kk, setKk] = useState(true);
  const [showMoocPanel, setShowMoocPanel] = useState(false);

  const [teacherRows, setTeacherRows] = useState<TeacherDutyRow[]>(
    buildDefaultTeachers()
  );
  const [search, setSearch] = useState("");
  const [newTeacherName, setNewTeacherName] = useState("");
  const [newTeacherSlot, setNewTeacherSlot] = useState("");

  const [doctoralRows, setDoctoralRows] = useState<DoctoralDayRow[]>(
    INITIAL_DOCTORAL_ROWS
  );
  const [docDayKey, setDocDayKey] = useState<string>("mon");
  const [docTimeSlot, setDocTimeSlot] = useState<
    "slot_8_12" | "slot_12_15" | "slot_15_18"
  >("slot_8_12");
  const [docPersonName, setDocPersonName] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAll() {
      setLoading(true);

      const [teachersRes, doctoralRes] = await Promise.all([
        supabase
          .from("duty_assignments")
          .select("*")
          .order("teacher_no", { ascending: true }),
        supabase
          .from("doctoral_duties")
          .select("*")
          .order("sort_order", { ascending: true }),
      ]);

      if (!active) return;

      if (
        !teachersRes.error &&
        teachersRes.data &&
        teachersRes.data.length > 0
      ) {
        setTeacherRows(
          teachersRes.data.map((d, idx) => ({
            teacher_no: d.teacher_no ?? idx + 1,
            teacher_name: d.teacher_name,
            selected_slots: Array.isArray(d.selected_slots)
              ? d.selected_slots
              : [],
          }))
        );
      } else {
        setTeacherRows(buildDefaultTeachers());
      }

      if (
        !doctoralRes.error &&
        doctoralRes.data &&
        doctoralRes.data.length > 0
      ) {
        const merged = doctoralRes.data.map((row, idx) => {
          const dayMeta = DAYS.find((d) => d.key === row.day_key) ?? {
            key: row.day_key,
            kk: row.day_key,
            ru: row.day_key,
          };
          return {
            id: row.id,
            day_key: row.day_key,
            day_kk: dayMeta.kk,
            day_ru: dayMeta.ru,
            slot_8_12: row.slot_8_12 ?? "",
            slot_12_15: row.slot_12_15 ?? "",
            slot_15_18: row.slot_15_18 ?? "",
            sort_order: row.sort_order ?? idx + 1,
          };
        });
        setDoctoralRows(merged);
      } else {
        setDoctoralRows(INITIAL_DOCTORAL_ROWS);
      }

      setLoading(false);
    }

    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const todaySummary = useMemo(() => {
    const now = new Date();
    const jsDay = now.getDay();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const activeShift: 1 | 2 | null =
      currentMinutes < 13 * 60 ? 1 : currentMinutes <= 18 * 60 ? 2 : null;

    const todayMeta = DAYS.find((d) => d.jsDay === jsDay);
    if (!todayMeta) {
      return {
        isSunday: true,
        dayLabelKk: "Жексенбі",
        dayLabelRu: "Воскресенье",
        activeShift,
        shift1: [] as string[],
        shift2: [] as string[],
        doctoral: null as DoctoralDayRow | null,
      };
    }

    const shift1 = teacherRows
      .filter((t) => t.selected_slots.includes(`${todayMeta.key}_1`))
      .map((t) => t.teacher_name);
    const shift2 = teacherRows
      .filter((t) => t.selected_slots.includes(`${todayMeta.key}_2`))
      .map((t) => t.teacher_name);
    const doctoral =
      doctoralRows.find((d) => d.day_key === todayMeta.key) ?? null;

    return {
      isSunday: false,
      dayLabelKk: todayMeta.kk,
      dayLabelRu: todayMeta.ru,
      activeShift,
      shift1,
      shift2,
      doctoral,
    };
  }, [teacherRows, doctoralRows]);

  function toggleTeacherSlot(teacherNo: number, slotKey: string) {
    setStatusMsg(null);
    setTeacherRows((prev) =>
      prev.map((row) => {
        if (row.teacher_no !== teacherNo) return row;
        const exists = row.selected_slots.includes(slotKey);
        return {
          ...row,
          selected_slots: exists
            ? row.selected_slots.filter((s) => s !== slotKey)
            : [...row.selected_slots, slotKey],
        };
      })
    );
  }

  function handleAddTeacher(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newTeacherName.trim();
    if (!trimmed) return;

    const nextNo =
      teacherRows.length > 0
        ? Math.max(...teacherRows.map((r) => r.teacher_no)) + 1
        : 1;

    setTeacherRows((prev) => [
      ...prev,
      {
        teacher_no: nextNo,
        teacher_name: trimmed,
        selected_slots: newTeacherSlot ? [newTeacherSlot] : [],
      },
    ]);
    setNewTeacherName("");
    setNewTeacherSlot("");
    setStatusMsg(
      kk
        ? "Оқытушы қосылды. Базаға сақтау үшін «Сақтау» батырмасын басыңыз."
        : "Преподаватель добавлен. Нажмите «Сохранить» для записи в базу."
    );
  }

  function handleDeleteTeacher(teacherNo: number, teacherName: string) {
    setTeacherRows((prev) =>
      prev
        .filter((r) => r.teacher_no !== teacherNo)
        .map((r, idx) => ({ ...r, teacher_no: idx + 1 }))
    );
    setStatusMsg(
      kk
        ? `«${teacherName}» тізімнен өшірілді. Өзгерісті бекіту үшін «Сақтау» батырмасын басыңыз.`
        : `«${teacherName}» удалён из списка. Нажмите «Сохранить» для подтверждения.`
    );
  }

  function handleAddDoctoralEntry(e: React.FormEvent) {
    e.preventDefault();
    const person = docPersonName.trim();
    if (!person) return;

    setDoctoralRows((prev) =>
      prev.map((row) => {
        if (row.day_key !== docDayKey) return row;
        const currentText = row[docTimeSlot].trim();
        const existingLines = currentText
          ? currentText.split("\n").filter(Boolean)
          : [];
        const nextLine =
          existingLines.length > 0
            ? `${existingLines.length + 1}) ${person}`
            : person;

        return {
          ...row,
          [docTimeSlot]: currentText
            ? `${currentText}\n${nextLine}`
            : nextLine,
        };
      })
    );

    setDocPersonName("");
    setStatusMsg(
      kk
        ? "Докторант кестеге қосылды. Базаға сақтау үшін «Сақтау» батырмасын басыңыз."
        : "Докторант добавлен в таблицу. Нажмите «Сохранить» для записи в базу."
    );
  }

  function handleUpdateDoctoralCell(
    dayKey: string,
    field: "slot_8_12" | "slot_12_15" | "slot_15_18",
    value: string
  ) {
    setDoctoralRows((prev) =>
      prev.map((row) =>
        row.day_key === dayKey ? { ...row, [field]: value } : row
      )
    );
  }

  function handleClearDoctoralDay(dayKey: string) {
    setDoctoralRows((prev) =>
      prev.map((row) =>
        row.day_key === dayKey
          ? { ...row, slot_8_12: "", slot_12_15: "", slot_15_18: "" }
          : row
      )
    );
  }

  async function handleSaveAll() {
    setSaving(true);
    setStatusMsg(null);

    await supabase.from("duty_assignments").delete().neq("teacher_name", "");

    const teacherPayload = teacherRows.map((r, idx) => ({
      teacher_no: idx + 1,
      teacher_name: r.teacher_name,
      selected_slots: r.selected_slots,
      updated_at: new Date().toISOString(),
    }));

    const { error: teacherErr } = await supabase
      .from("duty_assignments")
      .insert(teacherPayload);

    if (teacherErr) {
      setStatusMsg(`${kk ? "Қате" : "Ошибка"}: ${teacherErr.message}`);
      setSaving(false);
      return;
    }

    const { data: existingDoc } = await supabase
      .from("doctoral_duties")
      .select("id, day_key");

    const existingMap = new Map<string, string>();
    for (const item of existingDoc ?? []) {
      existingMap.set(item.day_key, item.id);
    }

    const docPayload = doctoralRows.map((d, idx) => {
      const id = d.id ?? existingMap.get(d.day_key);
      return {
        ...(id ? { id } : {}),
        day_key: d.day_key,
        slot_8_12: d.slot_8_12,
        slot_12_15: d.slot_12_15,
        slot_15_18: d.slot_15_18,
        sort_order: d.sort_order || idx + 1,
        updated_at: new Date().toISOString(),
      };
    });

    const { error: docErr } = await supabase
      .from("doctoral_duties")
      .upsert(docPayload);

    if (docErr) {
      setStatusMsg(`${kk ? "Қате" : "Ошибка"}: ${docErr.message}`);
    } else {
      setStatusMsg(
        kk
          ? "Оқытушылар мен докторанттар кезекшілік кестелері Supabase-ке сәтті сақталды!"
          : "Графики дежурств преподавателей и докторантов успешно сохранены в Supabase!"
      );
    }

    setSaving(false);
  }

  function handleResetTeacherMarks() {
    setTeacherRows((prev) => prev.map((r) => ({ ...r, selected_slots: [] })));
    setStatusMsg(
      kk
        ? "+ белгілері тазартылды. Сақтау үшін «Сақтау» батырмасын басыңыз."
        : "Знаки «+» очищены. Нажмите «Сохранить» для фиксации."
    );
  }

  const filteredTeachers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teacherRows;
    return teacherRows.filter(
      (r) =>
        r.teacher_name.toLowerCase().includes(q) ||
        String(r.teacher_no).includes(q)
    );
  }, [teacherRows, search]);

  const moocTeachers = useMemo(
    () =>
      teacherRows.filter((r) =>
        r.teacher_name.toLowerCase().includes("моок")
      ),
    [teacherRows]
  );

  function handleExportCsv() {
    const slotHeaders = DAYS.flatMap((d) =>
      SHIFTS.map((s) => `${kk ? d.kk : d.ru} (${s.code} см.)`)
    );
    const teacherHeaders = [
      "№",
      kk ? "Оқытушының Т.А.Ә." : "Ф.И.О. преподавателя",
      ...slotHeaders,
    ];

    const teacherLines = filteredTeachers.map((r) => [
      String(r.teacher_no),
      r.teacher_name,
      ...DAYS.flatMap((d) =>
        SHIFTS.map((s) =>
          r.selected_slots.includes(`${d.key}_${s.code}`) ? "+" : ""
        )
      ),
    ]);

    const docHeader = [
      kk ? "Күн" : "День",
      "8:00-12:00",
      "12:00-15:00",
      "15:00-18:00",
    ];

    const docLines = doctoralRows.map((d) => [
      kk ? d.day_kk : d.day_ru,
      d.slot_8_12.replace(/\n/g, " | "),
      d.slot_12_15.replace(/\n/g, " | "),
      d.slot_15_18.replace(/\n/g, " | "),
    ]);

    const allLines = [
      [kk ? "ОҚЫТУШЫЛАР КЕСТЕСІ" : "ГРАФИК ПРЕПОДАВАТЕЛЕЙ"],
      teacherHeaders,
      ...teacherLines,
      [],
      [kk ? "ДОКТОРАНТТАР КЕСТЕСІ" : "ГРАФИК ДОКТОРАНТОВ"],
      docHeader,
      ...docLines,
    ];

    const csv =
      "\uFEFF" +
      allLines
        .map((line) =>
          line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")
        )
        .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "grafik_dezhurstva_2026_2027.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleExportExcel() {
    setExporting(true);
    try {
      const [{ default: XLSX }, { saveAs }] = await Promise.all([
        import("xlsx"),
        import("file-saver"),
      ]);

      const wb = XLSX.utils.book_new();

      const teacherData = filteredTeachers.map((r, idx) => {
        const obj: Record<string, string | number> = {
          "№": idx + 1,
          [kk ? "Оқытушының Т.А.Ә." : "Ф.И.О. преподавателя"]: r.teacher_name,
        };
        for (const d of DAYS) {
          for (const s of SHIFTS) {
            const label = `${kk ? d.kk : d.ru} (${s.code} см.)`;
            obj[label] = r.selected_slots.includes(`${d.key}_${s.code}`)
              ? "+"
              : "";
          }
        }
        return obj;
      });

      const wsTeachers = XLSX.utils.json_to_sheet(teacherData);
      XLSX.utils.book_append_sheet(wb, wsTeachers, "Оқытушылар");

      const docData = doctoralRows.map((d) => ({
        [kk ? "Күн" : "День"]: kk ? d.day_kk : d.day_ru,
        "8:00-12:00": d.slot_8_12,
        "12:00-15:00": d.slot_12_15,
        "15:00-18:00": d.slot_15_18,
      }));

      const wsDoc = XLSX.utils.json_to_sheet(docData);
      wsDoc["!cols"] = [{ wch: 16 }, { wch: 28 }, { wch: 32 }, { wch: 32 }];
      XLSX.utils.book_append_sheet(wb, wsDoc, "Докторанттар");

      const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      saveAs(new Blob([buf]), "grafik_dezhurstva_2026_2027.xlsx");
    } finally {
      setExporting(false);
    }
  }

  async function handleExportWord() {
    setExporting(true);
    try {
      const [docx, { saveAs }] = await Promise.all([
        import("docx"),
        import("file-saver"),
      ]);

      const {
        Document,
        Packer,
        Paragraph,
        Table,
        TableCell,
        TableRow,
        TextRun,
        WidthType,
        AlignmentType,
        PageOrientation,
      } = docx;

      const teacherSlotHeaders = DAYS.flatMap((d) =>
        SHIFTS.map((s) => `${kk ? d.kk : d.ru}\n${s.code} см.`)
      );

      const teacherWordRows = [
        new TableRow({
          tableHeader: true,
          children: [
            "№",
            kk ? "Оқытушының Т.А.Ә." : "Ф.И.О. преподавателя",
            ...teacherSlotHeaders,
          ].map(
            (title) =>
              new TableCell({
                shading: { fill: "EFEAF8" },
                children: title.split("\n").map(
                  (line) =>
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({ text: line, bold: true, size: 15 }),
                      ],
                    })
                ),
              })
          ),
        }),
        ...filteredTeachers.map(
          (r, idx) =>
            new TableRow({
              children: [
                String(idx + 1),
                r.teacher_name,
                ...DAYS.flatMap((d) =>
                  SHIFTS.map((s) =>
                    r.selected_slots.includes(`${d.key}_${s.code}`) ? "+" : ""
                  )
                ),
              ].map(
                (cellVal, cIdx) =>
                  new TableCell({
                    children: [
                      new Paragraph({
                        alignment:
                          cIdx === 1 ? AlignmentType.LEFT : AlignmentType.CENTER,
                        children: [
                          new TextRun({
                            text: cellVal,
                            bold: cellVal === "+",
                            size: 16,
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            })
        ),
      ];

      const docTableRows = [
        new TableRow({
          tableHeader: true,
          children: [
            kk ? "Күн" : "День",
            "8:00-12:00",
            "12:00-15:00",
            "15:00-18:00",
          ].map(
            (title) =>
              new TableCell({
                shading: { fill: "EFEAF8" },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: title, bold: true, size: 18 }),
                    ],
                  }),
                ],
              })
          ),
        }),
        ...doctoralRows.map(
          (r) =>
            new TableRow({
              children: [
                kk ? r.day_kk : r.day_ru,
                r.slot_8_12 || "—",
                r.slot_12_15 || "—",
                r.slot_15_18 || "—",
              ].map(
                (cellText) =>
                  new TableCell({
                    children: cellText.split("\n").map(
                      (line) =>
                        new Paragraph({
                          children: [new TextRun({ text: line, size: 17 })],
                        })
                    ),
                  })
              ),
            })
        ),
      ];

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                size: {
                  orientation: PageOrientation.LANDSCAPE,
                },
              },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: kk
                      ? "ӘЛ-ФАРАБИ АТЫНДАҒЫ ҚАЗАҚ ҰЛТТЫҚ УНИВЕРСИТЕТІ • ФИЛОЛОГИЯ ФАКУЛЬТЕТІ"
                      : "КАЗАХСКИЙ НАЦИОНАЛЬНЫЙ УНИВЕРСИТЕТ им. АЛЬ-ФАРАБИ • ФИЛОЛОГИЧЕСКИЙ ФАКУЛЬТЕТ",
                    bold: true,
                    size: 20,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 160 },
                children: [
                  new TextRun({
                    text: kk
                      ? "2026–2027 ОҚУ ЖЫЛЫНА АРНАЛҒАН ОҚЫТУШЫЛАРДЫҢ КЕЗЕКШІЛІК КЕСТЕСІ"
                      : "ГРАФИК ДЕЖУРСТВА ПРЕПОДАВАТЕЛЕЙ НА 2026–2027 УЧЕБНЫЙ ГОД",
                    bold: true,
                    size: 22,
                  }),
                ],
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: teacherWordRows,
              }),
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 160, after: 280 },
                children: [
                  new TextRun({
                    text: kk
                      ? "Кафедра меңгерушісі Демченко А.С. ____________________"
                      : "Заведующий кафедрой Демченко А.С. ____________________",
                    bold: true,
                    size: 19,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 140 },
                children: [
                  new TextRun({
                    text: kk
                      ? "ДОКТОРАНТТАРДЫҢ КЕЗЕКШІЛІК КЕСТЕСІ (2026–2027)"
                      : "ГРАФИК ДЕЖУРСТВА ДОКТОРАНТОВ (2026–2027)",
                    bold: true,
                    size: 22,
                  }),
                ],
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: docTableRows,
              }),
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, "grafik_dezhurstva_polnyi_2026_2027.docx");
    } finally {
      setExporting(false);
    }
  }

  return (
    <AppShell
      title={kk ? "Кезекшілік кестесі" : "График дежурств"}
      subtitle={
        kk
          ? "2026–2027 оқу жылы • Оқытушылар және докторанттар кестесі"
          : "2026–2027 учебный год • График преподавателей и докторантов"
      }
    >
      <div className="w-full max-w-full space-y-4 overflow-x-hidden sm:space-y-6">
        <section className="rounded-3xl border-2 border-[#593585]/20 bg-gradient-to-br from-[#F7F3FC] via-white to-[#FAF8FD] p-3.5 shadow-sm sm:p-5">
          <div className="mb-3.5 flex flex-col gap-3 sm:mb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#593585] text-white shadow-xs sm:h-10 sm:w-10">
                <CalendarCheck size={18} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xs font-bold leading-snug text-[#252033] sm:text-base">
                    {kk
                      ? `Бүгінгі кезекшілер (${todaySummary.dayLabelKk})`
                      : `Дежурные сегодня (${todaySummary.dayLabelRu})`}
                  </h2>
                  {!todaySummary.isSunday && todaySummary.activeShift && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 sm:px-2.5 sm:text-[11px]">
                      <Clock size={11} />
                      {kk
                        ? `Қазір ${todaySummary.activeShift}-ауысым`
                        : `Сейчас ${todaySummary.activeShift}-я смена`}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-gray-500 sm:text-xs">
                  {kk
                    ? "Бүгінгі ауысым бойынша кезекші оқытушылар мен докторанттар"
                    : "Список дежурных преподавателей и докторантов на текущий день"}
                </p>
              </div>
            </div>

            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center print:hidden">
              <button
                type="button"
                onClick={() => setShowMoocPanel((prev) => !prev)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold transition sm:py-2 sm:text-xs ${
                  showMoocPanel
                    ? "border-[#593585] bg-[#593585] text-white"
                    : "border-[#E3DEEC] bg-white text-[#593585] hover:bg-[#F0EAF8]"
                }`}
              >
                <GraduationCap size={14} />
                <span>МООК ({moocTeachers.length})</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E3DEEC] bg-white px-3 py-2 text-[11px] font-semibold text-gray-700 transition hover:bg-gray-50 sm:py-2 sm:text-xs"
              >
                <Printer size={14} />
                <span>{kk ? "Басып шығару" : "Печать"}</span>
              </button>
            </div>
          </div>

          {todaySummary.isSunday ? (
            <div className="rounded-2xl border border-[#ECE7F4] bg-white p-3.5 text-xs text-gray-600">
              {kk
                ? "Бүгін жексенбі — кезекшілік жоқ (демалыс күні)."
                : "Сегодня воскресенье — дежурств нет (выходной день)."}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 sm:gap-3.5">
              <div
                className={`rounded-2xl border p-3 transition sm:p-3.5 ${
                  todaySummary.activeShift === 1
                    ? "border-[#593585] bg-white ring-2 ring-[#593585]/15"
                    : "border-[#ECE7F4] bg-white"
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#252033] sm:text-xs">
                    {kk ? "1-ауысым (08:00–13:00)" : "1-я смена (08:00–13:00)"}
                  </span>
                  <span className="rounded-lg bg-[#F4F0FA] px-2 py-0.5 text-[10px] font-bold text-[#593585] sm:text-[11px]">
                    {todaySummary.shift1.length}
                  </span>
                </div>
                {todaySummary.shift1.length > 0 ? (
                  <ul className="space-y-1 text-[11px] leading-relaxed text-gray-700 sm:space-y-1.5 sm:text-xs">
                    {todaySummary.shift1.map((name, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#593585]" />
                        <span className="break-words">{name}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-gray-400">—</p>
                )}
              </div>

              <div
                className={`rounded-2xl border p-3 transition sm:p-3.5 ${
                  todaySummary.activeShift === 2
                    ? "border-[#593585] bg-white ring-2 ring-[#593585]/15"
                    : "border-[#ECE7F4] bg-white"
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#252033] sm:text-xs">
                    {kk ? "2-ауысым (13:00–18:00)" : "2-я смена (13:00–18:00)"}
                  </span>
                  <span className="rounded-lg bg-[#F4F0FA] px-2 py-0.5 text-[10px] font-bold text-[#593585] sm:text-[11px]">
                    {todaySummary.shift2.length}
                  </span>
                </div>
                {todaySummary.shift2.length > 0 ? (
                  <ul className="space-y-1 text-[11px] leading-relaxed text-gray-700 sm:space-y-1.5 sm:text-xs">
                    {todaySummary.shift2.map((name, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#593585]" />
                        <span className="break-words">{name}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-gray-400">—</p>
                )}
              </div>

              <div className="rounded-2xl border border-[#ECE7F4] bg-white p-3 sm:p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#252033] sm:text-xs">
                    {kk ? "Докторанттар (бүгін)" : "Докторанты (сегодня)"}
                  </span>
                  <span className="rounded-lg bg-[#F4F0FA] px-2 py-0.5 text-[10px] font-semibold text-[#593585] sm:text-[11px]">
                    08:00–18:00
                  </span>
                </div>
                {todaySummary.doctoral ? (
                  <div className="space-y-1 text-[11px] leading-relaxed text-gray-700 sm:space-y-1.5 sm:text-xs">
                    <div>
                      <span className="font-semibold text-[#252033]">
                        8:00–12:00:{" "}
                      </span>
                      <span className="whitespace-pre-line break-words">
                        {todaySummary.doctoral.slot_8_12 || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#252033]">
                        12:00–15:00:{" "}
                      </span>
                      <span className="whitespace-pre-line break-words">
                        {todaySummary.doctoral.slot_12_15 || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#252033]">
                        15:00–18:00:{" "}
                      </span>
                      <span className="whitespace-pre-line break-words">
                        {todaySummary.doctoral.slot_15_18 || "—"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">—</p>
                )}
              </div>
            </div>
          )}
        </section>

        {showMoocPanel && (
          <div className="rounded-3xl border border-[#D8D1E6] bg-white p-3.5 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-[#252033] sm:text-base">
                  {kk
                    ? "МООК бағыты бойынша оқытушылар деректері"
                    : "Данные преподавателей по направлению МООК"}
                </h3>
                <p className="text-[11px] text-gray-500 sm:text-xs">
                  {kk
                    ? `Жалпы саны: ${moocTeachers.length} маман • Кезекшілік ауысымдары`
                    : `Всего специалистов: ${moocTeachers.length} • Смены дежурств`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMoocPanel(false)}
                className="rounded-xl border border-[#E3DEEC] p-2 text-gray-500 hover:bg-gray-50"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
              {moocTeachers.map((m) => (
                <div
                  key={m.teacher_no}
                  className="rounded-2xl border border-[#ECE7F4] bg-[#FAF9FC] p-3 text-[11px] leading-relaxed sm:p-3.5 sm:text-xs"
                >
                  <div className="break-words font-bold text-[#252033]">
                    #{m.teacher_no} — {m.teacher_name}
                  </div>
                  <div className="mt-1 break-words text-gray-600">
                    <span className="font-semibold text-[#593585]">
                      {kk ? "Ауысымдар:" : "Смены:"}
                    </span>{" "}
                    {m.selected_slots.length > 0
                      ? m.selected_slots
                          .map((s) => formatSlotLabel(s, kk))
                          .join(", ")
                      : kk
                      ? "Белгіленбеген"
                      : "Не отмечены"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2.5 rounded-3xl border border-[#EEEAF3] bg-white p-3 shadow-sm sm:gap-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between print:hidden">
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto">
            <div className="relative w-full sm:w-56">
              <Search
                size={14}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  kk ? "Оқытушыны іздеу..." : "Поиск преподавателя..."
                }
                className="w-full rounded-xl border border-[#E3DEEC] py-2 pr-3 pl-8 text-xs outline-none focus:border-[#593585]"
              />
            </div>

            <form
              onSubmit={handleAddTeacher}
              className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center"
            >
              <input
                type="text"
                value={newTeacherName}
                onChange={(e) => setNewTeacherName(e.target.value)}
                placeholder={
                  kk ? "Жаңа оқытушы Т.А.Ә." : "Новый преподаватель"
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3 py-2 text-xs outline-none focus:border-[#593585] sm:w-48"
              />
              <select
                value={newTeacherSlot}
                onChange={(e) => setNewTeacherSlot(e.target.value)}
                className="w-full rounded-xl border border-[#E3DEEC] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#593585] sm:w-auto"
              >
                <option value="">
                  {kk ? "Ауысым (міндетті емес)" : "Смена (необяз.)"}
                </option>
                {DAYS.flatMap((d) =>
                  SHIFTS.map((s) => (
                    <option
                      key={`${d.key}_${s.code}`}
                      value={`${d.key}_${s.code}`}
                    >
                      {(kk ? d.kk : d.ru) + " — " + s.code + " см."}
                    </option>
                  ))
                )}
              </select>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E3DEEC] bg-[#FAF9FC] px-3 py-2 text-xs font-semibold text-[#252033] hover:bg-[#F0EAF8] sm:w-auto"
              >
                <UserPlus size={14} className="text-[#593585]" />
                <span>{kk ? "Қосу" : "Добавить"}</span>
              </button>
            </form>
          </div>

          <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
            <button
              type="button"
              onClick={() => setKk((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E3DEEC] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#593585] hover:bg-[#F6F4FA] sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <Languages size={13} />
              <span>{kk ? "ҚАЗ → РУС" : "РУС → ҚАЗ"}</span>
            </button>

            <button
              type="button"
              onClick={handleResetTeacherMarks}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E3DEEC] bg-white px-2.5 py-2 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <RotateCcw size={13} />
              <span>{kk ? "«+» өшіру" : "Очистить «+»"}</span>
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={handleExportExcel}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-2 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <FileSpreadsheet size={13} />
              <span>Excel</span>
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={handleExportWord}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600 px-2.5 py-2 text-[11px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <FileText size={13} />
              <span>Word</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#F0EAF8] px-2.5 py-2 text-[11px] font-semibold text-[#593585] hover:bg-[#E4D9F4] sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <Download size={13} />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#593585] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#47296B] disabled:opacity-60 sm:gap-1.5 sm:px-4 sm:text-xs"
            >
              <Save size={13} />
              <span>
                {saving
                  ? kk
                    ? "Сақталуда..."
                    : "Сохранение..."
                  : kk
                  ? "Сақтау"
                  : "Сохранить"}
              </span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="rounded-2xl border border-[#E3DEEC] bg-[#F8F6FC] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#252033]">
            {statusMsg}
          </div>
        )}

        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-3.5 shadow-sm sm:p-5">
          <div className="mb-3.5 text-center sm:mb-4">
            <p className="text-[10px] font-semibold leading-relaxed tracking-wider text-gray-500 uppercase sm:text-[11px]">
              {kk
                ? "ӘЛ-ФАРАБИ АТЫНДАҒЫ ҚАЗАҚ ҰЛТТЫҚ УНИВЕРСИТЕТІ • ФИЛОЛОГИЯ ФАКУЛЬТЕТІ"
                : "КАЗАХСКИЙ НАЦИОНАЛЬНЫЙ УНИВЕРСИТЕТ им. АЛЬ-ФАРАБИ • ФИЛОЛОГИЧЕСКИЙ ФАКУЛЬТЕТ"}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-gray-600 sm:mt-1 sm:text-xs">
              {kk
                ? "Орыс филологиясы және әлемдік әдебиет кафедрасы"
                : "Кафедра русской филологии и мировой литературы"}
            </p>
            <h2 className="mt-1 text-xs font-bold leading-snug text-[#252033] sm:mt-1.5 sm:text-base">
              {kk
                ? "2026–2027 оқу жылына арналған кафедра оқытушыларының кезекшілік кестесі"
                : "График дежурства преподавателей кафедры на 2026–2027 учебный год"}
            </h2>
          </div>

          {loading ? (
            <p className="py-8 text-center text-xs text-gray-500 sm:py-10 sm:text-sm">
              {kk ? "Кесте жүктелуде..." : "Загрузка графика..."}
            </p>
          ) : (
            <div className="w-full max-w-full overflow-x-auto rounded-2xl border border-[#D8D1E6]">
              <table className="w-full border-collapse text-left text-[11px] sm:text-xs">
                <thead>
                  <tr className="bg-[#F4F0FA] text-[#252033]">
                    <th
                      rowSpan={2}
                      className="sticky left-0 z-20 w-7 border-r border-b border-[#D8D1E6] bg-[#F4F0FA] px-1.5 py-2 text-center font-bold sm:w-10 sm:px-2 sm:py-2.5"
                    >
                      №
                    </th>
                    <th
                      rowSpan={2}
                      className="sticky left-7 z-20 min-w-[132px] border-r border-b border-[#D8D1E6] bg-[#F4F0FA] px-2 py-2 font-bold sm:left-10 sm:min-w-[260px] sm:px-3 sm:py-2.5"
                    >
                      {kk ? "Оқытушының Т.А.Ә." : "Ф.И.О. преподавателя"}
                    </th>
                    {DAYS.map((day) => (
                      <th
                        key={day.key}
                        colSpan={2}
                        className="border-r border-b border-[#D8D1E6] px-1.5 py-1.5 text-center font-bold sm:px-2 sm:py-2.5"
                      >
                        {kk ? day.kk : day.ru}
                      </th>
                    ))}
                    <th
                      rowSpan={2}
                      className="border-b border-[#D8D1E6] bg-[#F4F0FA] px-1.5 py-2 text-center font-bold sm:px-2 sm:py-2.5 print:hidden"
                    >
                      {kk ? "Өш." : "Уд."}
                    </th>
                  </tr>
                  <tr className="bg-[#FAF8FD] text-[10px] text-gray-700 sm:text-[11px]">
                    {DAYS.map((day) =>
                      SHIFTS.map((shift) => (
                        <th
                          key={`${day.key}_${shift.code}`}
                          className="min-w-[62px] border-r border-b border-[#D8D1E6] px-1 py-1.5 text-center font-medium sm:min-w-[94px] sm:px-2 sm:py-2"
                        >
                          {kk ? shift.kk : shift.ru}
                        </th>
                      ))
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredTeachers.map((row) => (
                    <tr
                      key={row.teacher_no}
                      className="transition hover:bg-[#FAF8FD]"
                    >
                      <td className="sticky left-0 z-10 w-7 border-r border-b border-[#E5E0EE] bg-white px-1.5 py-2 text-center font-semibold text-gray-600 sm:w-10 sm:px-2 sm:py-2.5">
                        {row.teacher_no}
                      </td>
                      <td className="sticky left-7 z-10 min-w-[132px] border-r border-b border-[#E5E0EE] bg-white px-2 py-2 font-medium leading-snug text-[#252033] sm:left-10 sm:min-w-[260px] sm:px-3 sm:py-2.5">
                        <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                          <span className="break-words">{row.teacher_name}</span>
                          {row.selected_slots.length > 0 && (
                            <span className="mt-0.5 shrink-0 rounded-full bg-[#F4F0FA] px-1.5 py-0.5 text-[9px] font-semibold text-[#593585] sm:px-2 sm:text-[10px]">
                              {row.selected_slots.length}
                            </span>
                          )}
                        </div>
                      </td>
                      {DAYS.map((day) =>
                        SHIFTS.map((shift) => {
                          const slotKey = `${day.key}_${shift.code}`;
                          const marked = row.selected_slots.includes(slotKey);
                          return (
                            <td
                              key={slotKey}
                              onClick={() =>
                                toggleTeacherSlot(row.teacher_no, slotKey)
                              }
                              className={`cursor-pointer border-r border-b border-[#E5E0EE] px-1 py-2 text-center select-none transition sm:px-2 sm:py-3 ${
                                marked
                                  ? "bg-[#EDE5F8] text-xs font-bold text-[#593585] sm:text-sm"
                                  : "hover:bg-[#F5F2FA]"
                              }`}
                            >
                              {marked ? "+" : ""}
                            </td>
                          );
                        })
                      )}
                      <td className="border-b border-[#E5E0EE] px-1 py-2 text-center sm:px-2 sm:py-2.5 print:hidden">
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteTeacher(row.teacher_no, row.teacher_name)
                          }
                          title={kk ? "Оқытушыны өшіру" : "Удалить преподавателя"}
                          className="rounded-lg p-1 text-gray-400 transition hover:bg-red-50 hover:text-red-600 sm:p-1.5"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-3.5 flex flex-col justify-between gap-3 rounded-2xl border border-[#EFEBF5] bg-[#FAF9FC] p-3 text-[11px] leading-relaxed text-gray-700 sm:mt-4 sm:gap-4 sm:p-4 sm:text-xs lg:flex-row lg:items-end">
            <div>
              <div className="mb-1 font-bold text-[#252033]">
                {kk ? "Ескертпе:" : "Примечание:"}
              </div>
              <ul className="list-disc space-y-1 pl-4 sm:space-y-1.5 sm:pl-5">
                <li>
                  {kk
                    ? "Ауысым уақыты: 1 ауысым — 08:00–13:00, 2 ауысым — 13:00–18:00."
                    : "Время смен: 1 смена — 08:00–13:00, 2 смена — 13:00–18:00."}
                </li>
                <li>
                  {kk
                    ? "Әр оқытушы аптасына (дүйсенбіден сенбіге дейін) сабақтан бос бір ауысымды таңдайды."
                    : "Каждый преподаватель выбирает одну свободную от занятий смену в неделю (с понедельника по субботу)."}
                </li>
                <li>
                  {kk
                    ? "Кезекшілік жеке журналда «+» белгісімен белгіленеді."
                    : "Дежурство отмечается знаком «+» в отдельном журнале."}
                </li>
              </ul>
            </div>

            <div className="text-left font-medium text-[#252033] lg:text-right">
              <div>
                {kk
                  ? "Кафедра меңгерушісі Демченко А.С."
                  : "Заведующий кафедрой Демченко А.С."}
              </div>
              <div className="mt-1 text-gray-500">
                «____» ______________ 2026 г.
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-3.5 shadow-sm sm:p-5">
          <div className="mb-3.5 flex flex-col gap-3 sm:mb-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-xs font-bold leading-snug text-[#252033] sm:text-base">
                {kk
                  ? "Докторанттардың кезекшілік кестесі (2026–2027)"
                  : "График дежурства докторантов (2026–2027)"}
              </h3>
              <p className="mt-0.5 text-[11px] leading-relaxed text-gray-500 sm:text-xs">
                {kk
                  ? "Күн мен уақыт аралығы бойынша докторанттар тізімін өңдеу"
                  : "Редактирование списка докторантов по дням и временным интервалам"}
              </p>
            </div>

            <form
              onSubmit={handleAddDoctoralEntry}
              className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center print:hidden"
            >
              <select
                value={docDayKey}
                onChange={(e) => setDocDayKey(e.target.value)}
                className="w-full rounded-xl border border-[#E3DEEC] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#593585] sm:w-auto"
              >
                {DAYS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {kk ? d.kk : d.ru}
                  </option>
                ))}
              </select>

              <select
                value={docTimeSlot}
                onChange={(e) =>
                  setDocTimeSlot(
                    e.target.value as "slot_8_12" | "slot_12_15" | "slot_15_18"
                  )
                }
                className="w-full rounded-xl border border-[#E3DEEC] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#593585] sm:w-auto"
              >
                <option value="slot_8_12">8:00–12:00</option>
                <option value="slot_12_15">12:00–15:00</option>
                <option value="slot_15_18">15:00–18:00</option>
              </select>

              <input
                type="text"
                value={docPersonName}
                onChange={(e) => setDocPersonName(e.target.value)}
                placeholder={
                  kk ? "Докторанттың аты-жөні" : "Ф.И.О. докторанта"
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3 py-2 text-xs outline-none focus:border-[#593585] sm:w-48"
              />

              <button
                type="submit"
                className="w-full rounded-xl bg-[#593585] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#47296B] sm:w-auto"
              >
                {kk ? "Қосу" : "Добавить"}
              </button>
            </form>
          </div>

          <div className="w-full max-w-full overflow-x-auto rounded-2xl border border-[#D8D1E6]">
            <table className="w-full border-collapse text-left text-[11px] sm:text-xs">
              <thead>
                <tr className="bg-[#F4F0FA] text-[#252033]">
                  <th className="border-r border-b border-[#D8D1E6] px-2 py-2 font-bold sm:px-3 sm:py-2.5">
                    {kk ? "Күн" : "День"}
                  </th>
                  <th className="min-w-[105px] border-r border-b border-[#D8D1E6] px-2 py-2 font-bold sm:min-w-[155px] sm:px-3 sm:py-2.5">
                    8:00–12:00
                  </th>
                  <th className="min-w-[105px] border-r border-b border-[#D8D1E6] px-2 py-2 font-bold sm:min-w-[155px] sm:px-3 sm:py-2.5">
                    12:00–15:00
                  </th>
                  <th className="min-w-[105px] border-r border-b border-[#D8D1E6] px-2 py-2 font-bold sm:min-w-[155px] sm:px-3 sm:py-2.5">
                    15:00–18:00
                  </th>
                  <th className="border-b border-[#D8D1E6] px-1.5 py-2 text-center font-bold sm:px-2 sm:py-2.5 print:hidden">
                    {kk ? "Таз." : "Оч."}
                  </th>
                </tr>
              </thead>
              <tbody>
                {doctoralRows.map((row) => (
                  <tr key={row.day_key} className="align-top">
                    <td className="border-r border-b border-[#E5E0EE] bg-[#FAF8FD] px-2 py-2 font-bold whitespace-nowrap text-[#252033] sm:px-3 sm:py-2.5">
                      {kk ? row.day_kk : row.day_ru}
                    </td>
                    {(
                      ["slot_8_12", "slot_12_15", "slot_15_18"] as const
                    ).map((field) => (
                      <td
                        key={field}
                        className="border-r border-b border-[#E5E0EE] p-1 sm:p-1.5"
                      >
                        <textarea
                          rows={2}
                          value={row[field]}
                          onChange={(e) =>
                            handleUpdateDoctoralCell(
                              row.day_key,
                              field,
                              e.target.value
                            )
                          }
                          className="w-full resize-y rounded-xl border border-transparent bg-transparent p-1 text-[11px] leading-snug text-[#252033] outline-none focus:border-[#D8D1E6] focus:bg-[#FAF9FC] sm:rows-3 sm:p-1.5 sm:text-xs sm:leading-relaxed"
                        />
                      </td>
                    ))}
                    <td className="border-b border-[#E5E0EE] px-1.5 py-2 text-center sm:px-2 sm:py-2.5 print:hidden">
                      <button
                        type="button"
                        onClick={() => handleClearDoctoralDay(row.day_key)}
                        className="rounded-lg p-1 text-gray-400 transition hover:bg-red-50 hover:text-red-600 sm:p-1.5"
                        title={kk ? "Күнді тазалау" : "Очистить день"}
                      >
                        <X size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}