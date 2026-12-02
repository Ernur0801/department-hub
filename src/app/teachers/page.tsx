"use client";

import React, { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { supabase } from "@/lib/supabase";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  AlignmentType,
} from "docx";
import {
  Users,
  Trash2,
  Pencil,
  Cake,
  Search,
  Languages,
  X,
  Check,
  Database,
  UserPlus,
  Copy,
  Phone,
  FileSpreadsheet,
  FileText,
  Sparkles,
} from "lucide-react";

interface TeacherItem {
  id: string;
  full_name: string;
  birth_date: string | null;
  phone: string | null;
  email: string | null;
  position: string | null;
  degree: string | null;
  academic_title: string | null;
  category: string | null;
  fte: string | null;
  credits: string | null;
  employment_type: string | null;
  created_at?: string;
}

type SeedTeacher = Omit<TeacherItem, "id" | "created_at">;

const SEED_TEACHERS: SeedTeacher[] = [
  { full_name: "Джолдасбекова Баян Умирбековна", birth_date: "01.03.1962", phone: "+77012184162", email: "", position: "Профессор", degree: "Филол.ғ.д.", academic_title: "Профессор", category: "Практик", fte: "0.5", credits: "20", employment_type: "ішкі қоса атқарушы (декан)" },
  { full_name: "Баянбаева Жадыра Амангельдиевна", birth_date: "13.11.1971", phone: "+77771635461", email: "", position: "Профессор м.а.", degree: "Филол.ғ.к.", academic_title: "Қауымдаст. профессор", category: "Практик", fte: "0.5", credits: "20", employment_type: "ішкі қоса атқарушы (декан орынбасары)" },
  { full_name: "Демченко Алёна Сергеевна", birth_date: "01.12.1988", phone: "+77772402402", email: "", position: "Профессор м.а.", degree: "PhD докторы", academic_title: "Қауымдаст. профессор", category: "Практик", fte: "0.5", credits: "20", employment_type: "ішкі қоса атқарушы (кафедра меңгерушісі)" },
  { full_name: "Ахмет Ақбөпе Нұрқадырқызы", birth_date: "26.05.1993", phone: "+77478404145", email: "", position: "Доцент м.а.", degree: "PhD докторы", academic_title: "", category: "Практик", fte: "1", credits: "40", employment_type: "штаттық (каф.меңг. орынбасары)" },
  { full_name: "Еңсебай Гульназ Ерболқызы", birth_date: "27.07.1994", phone: "+77014118980", email: "", position: "Ассистент-профессор", degree: "PhD докторы", academic_title: "", category: "Практик", fte: "1", credits: "40", employment_type: "штаттық (каф.меңг. орынбасары)" },
  { full_name: "Ананьева Светлана Викторовна", birth_date: "01.01.1959", phone: "+77013929982", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Практик", fte: "0.5", credits: "20", employment_type: "сыртқы қоса атқарушы (жұмыс беруші)" },
  { full_name: "Бегалиева Сауле Баязовна", birth_date: "15.07.1958", phone: "+77027771604", email: "", position: "Профессор-зерттеуші", degree: "Пед.ғ.д.", academic_title: "Доцент", category: "Зерттеуші", fte: "1.5", credits: "30", employment_type: "штаттық" },
  { full_name: "Шанаев Русланбек Улугбекович", birth_date: "09.03.1990", phone: "+77479900903", email: "", position: "Доцент-зерттеуші", degree: "PhD докторы", academic_title: "", category: "Зерттеуші", fte: "1", credits: "20", employment_type: "штаттық" },
  { full_name: "Абдулина Алмагуль Бектасовна", birth_date: "09.08.1950", phone: "+77778091769", email: "", position: "Профессор", degree: "Филол.ғ.д.", academic_title: "Профессор", category: "Педагог", fte: "0.44", credits: "22", employment_type: "штаттық" },
  { full_name: "Алтынбекова Ольга Баймухановна", birth_date: "02.11.1951", phone: "+77772517797", email: "", position: "Профессор", degree: "Филол.ғ.д.", academic_title: "Профессор", category: "Педагог", fte: "0.2", credits: "10", employment_type: "штаттық" },
  { full_name: "Жаксылыков Аслан Жамелевич", birth_date: "09.04.1954", phone: "+77775279753", email: "", position: "Профессор", degree: "Филол.ғ.д.", academic_title: "Профессор", category: "Педагог", fte: "0.79", credits: "39.3", employment_type: "штаттық" },
  { full_name: "Касымова Рашида Тауекеловна", birth_date: "20.10.1951", phone: "+77772394925", email: "", position: "Профессор", degree: "Пед.ғ.д.", academic_title: "Профессор", category: "Педагог", fte: "0.72", credits: "36", employment_type: "штаттық" },
  { full_name: "Туманова Айнакуль Бектасовна", birth_date: "10.12.1956", phone: "+77055540808", email: "", position: "Профессор", degree: "Филол.ғ.д.", academic_title: "Профессор", category: "Педагог", fte: "0.62", credits: "31", employment_type: "штаттық" },
  { full_name: "Ахметжанова Айнаш Ильясовна", birth_date: "10.01.1971", phone: "+77013357206", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Қауымдаст. профессор", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Зуева Наталья Юрьевна", birth_date: "21.01.1960", phone: "+77772240406", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "1 + 0.2", credits: "50 + 10", employment_type: "штаттық" },
  { full_name: "Ихсангалиева Гульнара Куанышевна", birth_date: "28.07.1971", phone: "+77071712241", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "0.84", credits: "42", employment_type: "штаттық" },
  { full_name: "Какильбаева Энкар Толымхановна", birth_date: "03.11.1954", phone: "+77075552600", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "0.64", credits: "32", employment_type: "штаттық" },
  { full_name: "Ломова Елена Александровна", birth_date: "28.12.1960", phone: "+77758933917", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Муминов Салахитдин Омирдинович", birth_date: "07.03.1963", phone: "+77073757620", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "1 + 0.02", credits: "50 + 1", employment_type: "штаттық" },
  { full_name: "Нуржанова Жанна Советхановна", birth_date: "13.03.1974", phone: "+77075998844", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "1 + 0.26", credits: "50 + 13", employment_type: "штаттық" },
  { full_name: "Сансызбаева Сандугаш Кадралиевна", birth_date: "08.05.1973", phone: "+77081107686", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "1 + 0.1", credits: "50 + 5", employment_type: "штаттық" },
  { full_name: "Салханова Жанат Хамаровна", birth_date: "22.01.1960", phone: "+77017244170", email: "", position: "Доцент", degree: "Пед.ғ.д.", academic_title: "Доцент", category: "Педагог", fte: "1 + 0.02", credits: "50 + 1", employment_type: "штаттық" },
  { full_name: "Сарсекеева Наталья Канталиевна", birth_date: "21.03.1954", phone: "+77773172136", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "0.64", credits: "32", employment_type: "штаттық" },
  { full_name: "Турбекова Салтанат Актаевна", birth_date: "06.10.1957", phone: "+77071752836", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "1", credits: "50", employment_type: "штаттық" },
  { full_name: "Аманов Амиркул Шаукатұлы", birth_date: "12.06.1996", phone: "+77718730677", email: "", position: "Доцент м.а.", degree: "PhD докторы", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Әден Жансая Шүкірқызы", birth_date: "22.03.1994", phone: "+77758295959", email: "", position: "Доцент м.а.", degree: "PhD докторы", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Жаппаркулова Карлыгаш Нургаликызы", birth_date: "30.12.1989", phone: "+77756791589", email: "", position: "Доцент м.а.", degree: "PhD докторы", academic_title: "", category: "Педагог", fte: "0.3", credits: "15", employment_type: "штаттық" },
  { full_name: "Алибекова Куляш Еркиновна", birth_date: "15.05.1995", phone: "+77477866188", email: "", position: "Доцент м.а.", degree: "PhD докторы", academic_title: "", category: "Педагог", fte: "1", credits: "50", employment_type: "штаттық" },
  { full_name: "Тілеубай Гүльбану Қашқынбайқызы", birth_date: "26.06.1970", phone: "+77073121277", email: "", position: "Доцент м.а.", degree: "PhD докторы", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Абаева Жамиля Сериковна", birth_date: "24.08.1971", phone: "+77017419794", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "1 + 0.2", credits: "50 + 10", employment_type: "штаттық" },
  { full_name: "Абдуллаева Жибек Тураровна", birth_date: "12.01.1973", phone: "+77075960744", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Аманбаева Юлия Куспановна", birth_date: "25.07.1951", phone: "+77013719202", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "0.8", credits: "40", employment_type: "штаттық" },
  { full_name: "Базарбаева Айман Салиевна", birth_date: "29.04.1962", phone: "+77078330462", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "1", credits: "50", employment_type: "штаттық" },
  { full_name: "Болатова Гульжан Жамбыловна", birth_date: "17.07.1976", phone: "+77013265055", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.д.", academic_title: "", category: "Педагог", fte: "1", credits: "50", employment_type: "штаттық" },
  { full_name: "Ибраева Данара Сабыровна", birth_date: "02.08.1988", phone: "+77783309555", email: "", position: "аға оқытушы", degree: "PhD докторы", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Какишева Нурзада Турсумбековна", birth_date: "13.07.1961", phone: "+77017426933", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "1 + 0.2", credits: "50 + 10", employment_type: "штаттық" },
  { full_name: "Когай Эльмира Радиковна", birth_date: "27.02.1968", phone: "+77054409206", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Сагатова Самал Сагатовна", birth_date: "13.12.1976", phone: "+77015121836", email: "", position: "аға оқытушы", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "1 + 0.2", credits: "50 + 10", employment_type: "штаттық" },
  { full_name: "Тлепбергенова Айман Абылкасымовна", birth_date: "06.02.1966", phone: "+77771984248", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "1 + 0.4", credits: "50 + 20", employment_type: "штаттық" },
  { full_name: "Мухатаева Ардак Жанбырбаевна", birth_date: "06.08.1957", phone: "+77011350955", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Абаева Мадина Кабыловна", birth_date: "23.10.1986", phone: "+77013820534", email: "", position: "Доцент", degree: "Филол.ғ.к.", academic_title: "Доцент", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Сугирбекова Салтанат Ризабековна", birth_date: "12.10.1971", phone: "+77013712451", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Джундубаева Алла Абдрахмановна", birth_date: "05.02.1976", phone: "+77077254705", email: "", position: "Ассистент-профессор", degree: "PhD", academic_title: "", category: "Педагог", fte: "0.8", credits: "40", employment_type: "штаттық" },
  { full_name: "Адибаева Шолпан Тимуровна", birth_date: "02.12.1979", phone: "+77789741313", email: "", position: "Ассистент-профессор", degree: "Филол.ғ.к.", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Едренова Назгуль Тилепбергеновна", birth_date: "30.11.1989", phone: "+77029250705", email: "", position: "Ассистент-профессор", degree: "PhD", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Сабыржанова Мереке Сабыржановна", birth_date: "08.03.1979", phone: "+77079888688", email: "", position: "аға оқытушы", degree: "PhD", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Серебрянский Юрий Юрьевич", birth_date: "05.08.1975", phone: "+48577843522", email: "", position: "доцент м.а.", degree: "PhD", academic_title: "", category: "Педагог", fte: "1", credits: "50", employment_type: "штаттық" },
  { full_name: "Нурмаганбет Карлыгаш Ертаевна", birth_date: "21.02.1994", phone: "+77075212100", email: "", position: "оқытушы", degree: "PhD", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Саяхмет Салика Санатовна", birth_date: "06.08.1993", phone: "+77471071435", email: "", position: "Ассистент-профессор", degree: "PhD", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Темиркулова Гульзада Камысбековна", birth_date: "22.03.1973", phone: "+77027737959", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Мырзабек Бибіхан Мейрамбекқызы", birth_date: "30.09.1995", phone: "+77712196739", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.4", credits: "50 + 20", employment_type: "штаттық" },
  { full_name: "Карканова Айгуль Жолдубаевна", birth_date: "02.09.1981", phone: "+77057072970", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы (докторант)" },
  { full_name: "Джаламова Жанна Борисовна", birth_date: "02.10.1967", phone: "+77013345472", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Жусанбаева Аида Туребековна", birth_date: "12.01.1970", phone: "+77475980910", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Жүнісбаева Әсел Серікқызы", birth_date: "14.03.1995", phone: "+77029474672", email: "", position: "доцент м.а.", degree: "PhD", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Исалиева Сауле Темирбаевна", birth_date: "03.09.1972", phone: "+77782269359", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы (докторант)" },
  { full_name: "Баратов Шерзод Маматсабурович", birth_date: "12.05.1990", phone: "+77026667757", email: "", position: "доцент м.а.", degree: "PhD", academic_title: "", category: "Педагог", fte: "1", credits: "50", employment_type: "штаттық" },
  { full_name: "Жеңіс Нұрайым Нұрхатқызы", birth_date: "21.02.1993", phone: "+77079932102", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Имамбек Нурлы Куатбеккызы", birth_date: "11.02.1985", phone: "+77784103839", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Маукеева Айгуль Орынбасарқызы", birth_date: "17.12.1991", phone: "+77474451328", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Амантай Таңшолпан Қанатқызы", birth_date: "03.07.1993", phone: "+77754557578", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Нурмолдаев Дарын Муратович", birth_date: "07.11.1992", phone: "+77085199699", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Оспан Әсел Оспанқызы", birth_date: "01.01.1994", phone: "+77029258022", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Рысбаева Анар Баратаевна", birth_date: "30.11.1984", phone: "+77059901809", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "", credits: "", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Сайлауова Асем Саятқызы", birth_date: "14.07.1998", phone: "+77075409898", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Спанбек Арайлым Нұрланқызы", birth_date: "03.06.1997", phone: "+77015976905", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Таттимбетова Жибек Омирлановна", birth_date: "14.08.1992", phone: "+77021029691", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Сагинтаев Эмиль Борисович", birth_date: "18.09.1987", phone: "+77054252472", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Ілияс Арайлым Онласбекқызы", birth_date: "18.10.1995", phone: "+77072724929", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "штаттық" },
  { full_name: "Итжанова Назым Байгазиевна", birth_date: "10.07.1989", phone: "+77029757501", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1", credits: "50", employment_type: "штаттық" },
  { full_name: "Сейтқазы Эльмира Амангелдіқызы", birth_date: "26.05.1983", phone: "+77764617141", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Ахметбаева Улан Джапашевна", birth_date: "20.06.1959", phone: "+77055231417", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "штаттық" },
  { full_name: "Койлыбаева Салтанат Сакпановна", birth_date: "02.05.1981", phone: "+77011089779", email: "", position: "аға оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.2", credits: "50 + 10", employment_type: "штаттық" },
  { full_name: "Сулейменова Эльвира Айткеновна", birth_date: "01.11.1973", phone: "+77781184363", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Айқынбаева Балауса Абдыхалыққызы", birth_date: "29.10.1998", phone: "+77472910998", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "штаттық" },
  { full_name: "Тажибаева Уасима Маратовна", birth_date: "02.04.1999", phone: "+77051570103", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1", credits: "50", employment_type: "штаттық" },
  { full_name: "Қайырбек Меруерт Нұрланқызы", birth_date: "10.12.1993", phone: "+77478777039", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Қайратқызы Динара", birth_date: "25.04.1992", phone: "+77076373290", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Молдабек Әйгерім Талғатқызы", birth_date: "01.08.1996", phone: "+77081988598", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Дуйсембиева Гаухар Мектеповна", birth_date: "", phone: "", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Әбділда Дамир Мырзахметұлы", birth_date: "02.09.1992", phone: "+77006203552", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Мырзабек Изаура Мухтаровна", birth_date: "21.05.1989", phone: "+77056860093", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Беримжарова Асем Ерболатовна", birth_date: "16.10.1988", phone: "+77077507105", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Гунина Екатерина Евгеньевна", birth_date: "01.03.1997", phone: "+77079126092", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Дюсембекова Жансая Аканкызы", birth_date: "02.07.1994", phone: "+77473947742", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "1 + 0.5", credits: "50 + 25", employment_type: "штаттық" },
  { full_name: "Әбдір Алина Алибеккызы", birth_date: "10.09.2000", phone: "+77757032983", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Галымзаткызы Шахназ", birth_date: "19.11.1993", phone: "+77714010175", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы" },
  { full_name: "Тұрлықұл Диана Сейфуллақызы", birth_date: "27.08.1999", phone: "+77474565109", email: "", position: "оқытушы", degree: "", academic_title: "", category: "Педагог", fte: "0.5", credits: "25", employment_type: "сыртқы қоса атқарушы (докторант)" },
];

function parseDayMonth(raw: string | null): { day: number; month: number } | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const dotMatch = trimmed.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (dotMatch) {
    return { day: parseInt(dotMatch[1], 10), month: parseInt(dotMatch[2], 10) };
  }
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return { day: parseInt(isoMatch[3], 10), month: parseInt(isoMatch[2], 10) };
  }
  return null;
}

function getDaysUntilBirthday(raw: string | null): number | null {
  const dm = parseDayMonth(raw);
  if (!dm) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextBday = new Date(now.getFullYear(), dm.month - 1, dm.day);
  if (nextBday < today) {
    nextBday = new Date(now.getFullYear() + 1, dm.month - 1, dm.day);
  }
  return Math.round((nextBday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function TeachersPage() {
  const [kk, setKk] = useState(true);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("");
  const [degree, setDegree] = useState("");
  const [category, setCategory] = useState("");
  const [fte, setFte] = useState("");
  const [credits, setCredits] = useState("");
  const [employmentType, setEmploymentType] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [monthFilter, setMonthFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const [editing, setEditing] = useState<TeacherItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  async function fetchTeachers() {
    setLoading(true);
    setErrorMsg(null);
    const { data, error } = await supabase
      .from("teachers")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      setErrorMsg(error.message);
      setTeachers(SEED_TEACHERS.map((item, idx) => ({ ...item, id: `local-${idx + 1}` })));
    } else if (data && data.length > 0) {
      setTeachers(data);
    } else {
      setTeachers(SEED_TEACHERS.map((item, idx) => ({ ...item, id: `local-${idx + 1}` })));
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchTeachers();
  }, []);

  function copyText(key: string, text: string) {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  // Алдағы 7 күн ішіндегі және бүгінгі туған күн иелері
  const upcomingBirthdays = useMemo(() => {
    return teachers
      .map((t) => ({ teacher: t, daysLeft: getDaysUntilBirthday(t.birth_date) }))
      .filter((x) => x.daysLeft !== null && x.daysLeft >= 0 && x.daysLeft <= 7)
      .sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99));
  }, [teachers]);

  function buildGreetingText(t: TeacherItem) {
    if (kk) {
      return `Құрметті ${t.full_name}! Сізді туған күніңізбен шын жүректен құттықтаймыз! Зор денсаулық, ғылыми-шығармашылық табыс, отбасыңызға амандық тілейміз! Ізгі ниетпен, Орыс филологиясы және әлем әдебиеті кафедрасы.`;
    }
    return `Уважаемый(ая) ${t.full_name}! Сердечно поздравляем Вас с Днём рождения! Желаем крепкого здоровья, творческих и научных успехов, благополучия! С уважением, кафедра русской филологии и мировой литературы.`;
  }

  // 1. Excel (.xlsx) экспорт
  function exportToExcel() {
    const rows = filteredTeachers.map((t, i) => ({
      "№": i + 1,
      "Т.А.Ә. / ФИО": t.full_name,
      "Туған күні": t.birth_date || "",
      "Телефон": t.phone || "",
      "Лауазымы": t.position || "",
      "Ғылыми дәрежесі": t.degree || "",
      "Ғылыми атағы": t.academic_title || "",
      "Санаты": t.category || "",
      "Штаттық бірлік": t.fte || "",
      "Кредит саны": t.credits || "",
      "Штат / Түрі": t.employment_type || "",
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [
      { wch: 5 },
      { wch: 36 },
      { wch: 13 },
      { wch: 16 },
      { wch: 22 },
      { wch: 16 },
      { wch: 22 },
      { wch: 12 },
      { wch: 14 },
      { wch: 12 },
      { wch: 32 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Оқытушылар");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([buf], { type: "application/octet-stream" }),
      `Оқытушылар_базасы_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }

  // 2. Word (.docx) экспорт
  async function exportToWord() {
    const headers = [
      "№",
      "Т.А.Ә.",
      "Туған күні",
      "Телефон",
      "Лауазымы",
      "Дәрежесі",
      "Бірлік / Кр.",
      "Штат / Түрі",
    ];

    const headerRow = new TableRow({
      tableHeader: true,
      children: headers.map(
        (h) =>
          new TableCell({
            shading: { fill: "EFEAF8" },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: h, bold: true, size: 18 })],
              }),
            ],
          })
      ),
    });

    const dataRows = filteredTeachers.map(
      (t, i) =>
        new TableRow({
          children: [
            String(i + 1),
            t.full_name,
            t.birth_date || "—",
            t.phone || "—",
            t.position || "—",
            [t.degree, t.academic_title].filter(Boolean).join(", ") || "—",
            t.fte ? `${t.fte} (${t.credits || 0} кр.)` : "—",
            t.employment_type || t.category || "—",
          ].map(
            (val) =>
              new TableCell({
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: val, size: 18 })],
                  }),
                ],
              })
          ),
        })
    );

    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
              children: [
                new TextRun({
                  text: "КАФЕДРА ОҚЫТУШЫЛАРЫНЫҢ ТІЗІМІ (2026–2027 ОҚУ ЖЫЛЫ)",
                  bold: true,
                  size: 24,
                }),
              ],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [headerRow, ...dataRows],
            }),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Оқытушылар_тізімі_${new Date().toISOString().slice(0, 10)}.docx`);
  }

  async function handleSyncSeedToSupabase() {
    setSeeding(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    const { error } = await supabase.from("teachers").insert(SEED_TEACHERS);
    if (error) setErrorMsg(error.message);
    else {
      setSuccessMsg(kk ? "87 оқытушы базаға сақталды!" : "87 преподавателей сохранены в базу!");
      await fetchTeachers();
    }
    setSeeding(false);
  }

  async function handleAddTeacher(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSubmitting(true);
    const payload = {
      full_name: fullName.trim(),
      birth_date: birthDate.trim() || null,
      phone: phone.trim() || null,
      email: null,
      position: position.trim() || null,
      degree: degree.trim() || null,
      academic_title: null,
      category: category.trim() || null,
      fte: fte.trim() || null,
      credits: credits.trim() || null,
      employment_type: employmentType.trim() || null,
    };
    const { data, error } = await supabase.from("teachers").insert([payload]).select().single();
    if (error) setErrorMsg(error.message);
    else if (data) {
      setTeachers((prev) => [data, ...prev]);
      setFullName("");
      setBirthDate("");
      setPhone("");
      setPosition("");
      setDegree("");
      setCategory("");
      setFte("");
      setCredits("");
      setEmploymentType("");
      setShowAddModal(false);
    }
    setSubmitting(false);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !editing.full_name.trim()) return;
    setSavingEdit(true);
    const updates = {
      full_name: editing.full_name.trim(),
      birth_date: editing.birth_date?.trim() || null,
      phone: editing.phone?.trim() || null,
      position: editing.position?.trim() || null,
      degree: editing.degree?.trim() || null,
      category: editing.category?.trim() || null,
      fte: editing.fte?.trim() || null,
      credits: editing.credits?.trim() || null,
      employment_type: editing.employment_type?.trim() || null,
    };
    if (editing.id.startsWith("local-")) {
      const { data, error } = await supabase.from("teachers").insert([updates]).select().single();
      if (!error && data) {
        setTeachers((prev) => prev.map((it) => (it.id === editing.id ? data : it)));
        setEditing(null);
      } else if (error) setErrorMsg(error.message);
    } else {
      const { data, error } = await supabase
        .from("teachers")
        .update(updates)
        .eq("id", editing.id)
        .select()
        .single();
      if (!error && data) {
        setTeachers((prev) => prev.map((it) => (it.id === editing.id ? data : it)));
        setEditing(null);
      } else if (error) setErrorMsg(error.message);
    }
    setSavingEdit(false);
  }

  async function handleDeleteTeacher(t: TeacherItem) {
    if (!t.id.startsWith("local-")) {
      const { error } = await supabase.from("teachers").delete().eq("id", t.id);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
    }
    setTeachers((prev) => prev.filter((item) => item.id !== t.id));
  }

  const months = [
    { value: "01", kk: "Қаңтар", ru: "Январь" },
    { value: "02", kk: "Ақпан", ru: "Февраль" },
    { value: "03", kk: "Наурыз", ru: "Март" },
    { value: "04", kk: "Сәуір", ru: "Апрель" },
    { value: "05", kk: "Мамыр", ru: "Май" },
    { value: "06", kk: "Маусым", ru: "Июнь" },
    { value: "07", kk: "Шілде", ru: "Июль" },
    { value: "08", kk: "Тамыз", ru: "Август" },
    { value: "09", kk: "Қыркүйек", ru: "Сентябрь" },
    { value: "10", kk: "Қазан", ru: "Октябрь" },
    { value: "11", kk: "Қараша", ru: "Ноябрь" },
    { value: "12", kk: "Желтоқсан", ru: "Декабрь" },
  ];

  const categories = useMemo(() => {
    const set = new Set<string>();
    teachers.forEach((t) => t.category && set.add(t.category.trim()));
    return Array.from(set);
  }, [teachers]);

  const filteredTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teachers.filter((t) => {
      const dm = parseDayMonth(t.birth_date);
      const mStr = dm ? String(dm.month).padStart(2, "0") : null;
      if (monthFilter !== "ALL" && mStr !== monthFilter) return false;
      if (categoryFilter !== "ALL" && (t.category ?? "").trim() !== categoryFilter) return false;
      if (!q) return true;
      return (
        t.full_name.toLowerCase().includes(q) ||
        (t.birth_date ?? "").toLowerCase().includes(q) ||
        (t.phone ?? "").toLowerCase().includes(q) ||
        (t.position ?? "").toLowerCase().includes(q) ||
        (t.degree ?? "").toLowerCase().includes(q) ||
        (t.employment_type ?? "").toLowerCase().includes(q)
      );
    });
  }, [teachers, searchQuery, monthFilter, categoryFilter]);

  return (
    <AppShell
      title={kk ? "Оқытушылар базасы" : "База преподавателей"}
      subtitle={
        kk
          ? "2026–2027 оқу жылы • Іздеу, туған күндерді еске салу және Excel/Word экспорт"
          : "2026–2027 учебный год • Поиск, напоминания о днях рождения и экспорт"
      }
    >
      <div className="space-y-4">
        {/* БҮГІНГІ ЖӘНЕ ОСЫ АПТАДАҒЫ ТУҒАН КҮН ИЕЛЕРІ */}
        <div className="rounded-3xl border border-[#E7DFF3] bg-gradient-to-r from-[#FAF7FF] to-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#593585] text-white">
                <Cake size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#252033]">
                  {kk
                    ? "Бүгінгі және осы аптадағы туған күн иелері"
                    : "Именинники сегодня и на этой неделе"}
                </h3>
                <p className="text-[11px] text-gray-500">
                  {kk
                    ? "Құттықтау мәтінін бір басумен көшіріп, WhatsApp-қа жіберіңіз"
                    : "Скопируйте поздравление в один клик для отправки"}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#F0EAF8] px-3 py-1 text-xs font-bold text-[#593585]">
              {upcomingBirthdays.length} {kk ? "адам" : "чел."}
            </span>
          </div>

          {upcomingBirthdays.length === 0 ? (
            <p className="text-xs text-gray-500">
              {kk
                ? "Алдағы 7 күн ішінде туған күн иелері жоқ."
                : "В ближайшие 7 дней именинников нет."}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
              {upcomingBirthdays.map(({ teacher, daysLeft }) => (
                <div
                  key={teacher.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#EAE2F5] bg-white p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[#252033]">
                      {teacher.full_name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-gray-500">
                      <span className="font-semibold text-[#593585]">
                        {teacher.birth_date}
                      </span>
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-700">
                        {daysLeft === 0
                          ? kk
                            ? "Бүгін!"
                            : "Сегодня!"
                          : kk
                          ? `${daysLeft} күн қалды`
                          : `через ${daysLeft} дн.`}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(`bday-${teacher.id}`, buildGreetingText(teacher))
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#F0EAF8] px-2.5 py-1.5 text-[11px] font-semibold text-[#593585] transition hover:bg-[#593585] hover:text-white"
                  >
                    {copiedKey === `bday-${teacher.id}` ? (
                      <>
                        <Check size={12} />
                        {kk ? "Көшірілді" : "Скопировано"}
                      </>
                    ) : (
                      <>
                        <Sparkles size={12} />
                        {kk ? "Құттықтау" : "Поздравить"}
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ІЗДЕУ ЖӘНЕ ЭКСПОРТ ПАНЕЛІ */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#EEEAF3] bg-white p-4 shadow-sm">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[240px] flex-1">
              <Search
                size={15}
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  kk
                    ? "Іздеу: Т.А.Ә., туған күні, телефон, лауазым..."
                    : "Поиск: ФИО, дата рождения, телефон, должность..."
                }
                className="w-full rounded-xl border border-[#E3DEEC] bg-[#FAF9FC] py-2 pr-8 pl-9 text-xs outline-none focus:border-[#593585] focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-gray-400"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="rounded-xl border border-[#E3DEEC] bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#593585]"
            >
              <option value="ALL">{kk ? "Туған айы (барлығы)" : "Месяц (все)"}</option>
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {kk ? m.kk : m.ru}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-[#E3DEEC] bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#593585]"
            >
              <option value="ALL">{kk ? "Санаты (барлығы)" : "Категория (все)"}</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportToExcel}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <FileSpreadsheet size={14} />
              Excel (.xlsx)
            </button>

            <button
              type="button"
              onClick={exportToWord}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              <FileText size={14} />
              Word (.docx)
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#593585] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#47296B]"
            >
              <UserPlus size={14} />
              {kk ? "Қосу" : "Добавить"}
            </button>

            <button
              type="button"
              onClick={handleSyncSeedToSupabase}
              disabled={seeding}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F0EAF8] px-3 py-2 text-xs font-semibold text-[#593585] hover:bg-[#E4D9F4]"
            >
              <Database size={14} />
              {seeding ? "..." : kk ? "Базаға сақтау" : "В базу"}
            </button>

            <button
              type="button"
              onClick={() => setKk((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E3DEEC] bg-white px-2.5 py-2 text-xs font-semibold text-[#593585]"
            >
              <Languages size={14} />
              {kk ? "ҚАЗ" : "РУС"}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-2xl bg-red-50 px-4 py-2 text-xs text-red-600">{errorMsg}</div>
        )}
        {successMsg && (
          <div className="rounded-2xl bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-700">
            {successMsg}
          </div>
        )}

        {/* НЕГІЗГІ КЕСТЕ */}
        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Users size={18} className="text-[#593585]" />
            <h3 className="text-sm font-bold text-[#252033]">
              {kk
                ? `Оқытушылар тізімі (${filteredTeachers.length} / ${teachers.length})`
                : `Список преподавателей (${filteredTeachers.length} / ${teachers.length})`}
            </h3>
          </div>

          {loading ? (
            <p className="py-10 text-center text-sm text-gray-500">Жүктелуде...</p>
          ) : (
            <div className="max-h-[68vh] overflow-auto rounded-2xl border border-[#ECE7F4]">
              <table className="w-full min-w-[980px] border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 bg-[#F4EFFB] text-[#351F52]">
                  <tr className="border-b border-[#E3D9F0] font-bold">
                    <th className="w-12 px-3 py-3 text-center">№</th>
                    <th className="px-3.5 py-3">{kk ? "Т.А.Ә." : "Ф.И.О."}</th>
                    <th className="px-3.5 py-3">{kk ? "Туған күні" : "Дата рожд."}</th>
                    <th className="px-3.5 py-3">{kk ? "Телефон" : "Телефон"}</th>
                    <th className="px-3.5 py-3">{kk ? "Лауазымы" : "Должность"}</th>
                    <th className="px-3.5 py-3">{kk ? "Дәреже / Атақ" : "Степень"}</th>
                    <th className="px-3.5 py-3">{kk ? "Бірлік / Кредит" : "Ставка / Кред."}</th>
                    <th className="px-3.5 py-3">{kk ? "Штат / Түрі" : "Штат / Тип"}</th>
                    <th className="px-3.5 py-3 text-right">{kk ? "Әрекет" : "Действия"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1ECF8] text-[#252033]">
                  {filteredTeachers.map((t, idx) => (
                    <tr
                      key={t.id}
                      className="transition-colors odd:bg-white even:bg-[#FCFBFE] hover:bg-[#F5F0FC]"
                    >
                      <td className="px-3 py-2.5 text-center font-semibold text-gray-400">
                        {idx + 1}
                      </td>
                      <td className="px-3.5 py-2.5 font-bold whitespace-nowrap">{t.full_name}</td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        {t.birth_date ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#EFE9F8] px-2 py-0.5 font-semibold text-[#593585]">
                            <Cake size={11} />
                            {t.birth_date}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        {t.phone ? (
                          <div className="inline-flex items-center gap-1">
                            <Phone size={11} className="text-gray-400" />
                            <span>{t.phone}</span>
                            <button
                              type="button"
                              onClick={() => copyText(`ph-${t.id}`, t.phone!)}
                              className="rounded p-1 text-gray-400 hover:bg-[#EAE2F6] hover:text-[#593585]"
                            >
                              {copiedKey === `ph-${t.id}` ? (
                                <Check size={11} className="text-emerald-600" />
                              ) : (
                                <Copy size={11} />
                              )}
                            </button>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 font-medium">{t.position || "—"}</td>
                      <td className="px-3.5 py-2.5 text-gray-600">
                        {[t.degree, t.academic_title].filter(Boolean).join(" • ") || "—"}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <span className="font-semibold">{t.fte || "—"}</span>
                        {t.credits && (
                          <span className="ml-1.5 rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-600">
                            {t.credits} кр.
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-gray-600">
                        {t.employment_type || t.category || "—"}
                      </td>
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing({ ...t })}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DDD5EC] bg-white px-2.5 py-1 text-xs font-semibold hover:bg-[#F5F0FC]"
                          >
                            <Pencil size={11} className="text-[#593585]" />
                            {kk ? "Өңдеу" : "Изм."}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTeacher(t)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={11} />
                            {kk ? "Өшіру" : "Удал."}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ҚОСУ МОДАЛЫ */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold">
                {kk ? "Жаңа оқытушы қосу" : "Добавить преподавателя"}
              </h3>
              <button type="button" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddTeacher} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Т.А.Ә. *"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Туған күні (01.03.1985)"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Телефон (+7701...)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Лауазымы"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Ғылыми дәрежесі"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Санаты"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-[#E3DEEC] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Ставка (1 / 0.5)"
                  value={fte}
                  onChange={(e) => setFte(e.target.value)}
                  className="rounded-xl border border-[#E3DEEC] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Кредит (50 / 25)"
                  value={credits}
                  onChange={(e) => setCredits(e.target.value)}
                  className="rounded-xl border border-[#E3DEEC] px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Штат / Қоса атқарушы"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border px-4 py-2 text-xs font-semibold"
                >
                  Болдырмау
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#593585] px-4 py-2 text-xs font-semibold text-white"
                >
                  Сақтау
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ӨҢДЕУ МОДАЛЫ */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold">
                {kk ? "Оқытушы деректерін өзгерту" : "Изменить данные"}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <input
                type="text"
                required
                value={editing.full_name}
                onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editing.birth_date ?? ""}
                  onChange={(e) => setEditing({ ...editing, birth_date: e.target.value })}
                  className="rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editing.phone ?? ""}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className="rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editing.position ?? ""}
                  onChange={(e) => setEditing({ ...editing, position: e.target.value })}
                  className="rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editing.degree ?? ""}
                  onChange={(e) => setEditing({ ...editing, degree: e.target.value })}
                  className="rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  value={editing.category ?? ""}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="rounded-xl border border-[#E3DEEC] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editing.fte ?? ""}
                  onChange={(e) => setEditing({ ...editing, fte: e.target.value })}
                  className="rounded-xl border border-[#E3DEEC] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editing.credits ?? ""}
                  onChange={(e) => setEditing({ ...editing, credits: e.target.value })}
                  className="rounded-xl border border-[#E3DEEC] px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                value={editing.employment_type ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, employment_type: e.target.value })
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border px-4 py-2 text-xs font-semibold"
                >
                  Болдырмау
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-xl bg-[#593585] px-4 py-2 text-xs font-semibold text-white"
                >
                  Сақтау
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}