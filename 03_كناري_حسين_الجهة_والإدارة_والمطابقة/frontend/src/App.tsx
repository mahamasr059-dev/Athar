import { type ReactNode, useEffect, useMemo, useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { ErrorBoundary } from "@/components/error-boundary";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  Link,
  Route,
  Switch,
  Router as WouterRouter,
  useLocation,
  useParams,
} from "wouter";
import {
  setAuthTokenGetter,
  useHealthCheck,
  useGetCurrentUser,
  useLogin,
  useRegisterReporter,
  useListPublicReports,
  useGetPublicReport,
  useListMyReports,
  useGetReport,
  useCreateReport,
  useUpdateReport,
  useArchiveReport,
  useChangeReportStatus,
  useSetReportUrgency,
  useListSightings,
  useCreateSighting,
  useListReportMessages,
  useSendReportMessage,
  useRequestUploadUrl,
  useAddReportPhoto,
  useListReports,
  useGetAuthorityDashboard,
  useListMatches,
  useRecalculateMatches,
  useDecideMatch,
  useGetAdminDashboard,
  useListUsers,
  useGetUser,
  useCreateUser,
  useUpdateUser,
  useSetUserStatus,
  useArchiveUser,
  useUpdateProfile,
  useChangePassword,
  useListNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  getGetCurrentUserQueryKey,
  getListMyReportsQueryKey,
  getListReportMessagesQueryKey,
  getListSightingsQueryKey,
  getGetUserQueryKey,
} from "@workspace/api-client-react";
import type {
  ReportInput,
  Report,
  PublicReport,
  User,
  Match,
} from "@workspace/api-client-react";
import {
  Search,
  ShieldCheck,
  HeartHandshake,
  MapPin,
  UserRound,
  FilePlus2,
  Menu,
  LockKeyhole,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CircleCheck,
  CircleX,
  Bell,
  LogOut,
  Filter,
  Plus,
  Printer,
  MessageCircle,
  Check,
  Shield,
  Users,
  FileSearch,
  Archive,
  RefreshCw,
  KeyRound,
  Siren,
  X,
  ClipboardList,
  Send,
  Pencil,
  Home,
  Heart,
  BadgeCheck,
  Copy,
  BellRing,
  Compass,
  UserSearch,
  HandHeart,
  Cake,
  Eye,
} from "lucide-react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIconUrl from "leaflet/dist/images/marker-icon.png";
import markerShadowUrl from "leaflet/dist/images/marker-shadow.png";

const queryClient = new QueryClient();
const tokenKey = "athar_jwt";
setAuthTokenGetter(() => localStorage.getItem(tokenKey));
const governorates = [
  "أبين",
  "عدن",
  "البيضاء",
  "الجوف",
  "الحديدة",
  "المحويت",
  "أمانة العاصمة",
  "عمران",
  "ذمار",
  "ريمة",
  "شبوة",
  "صعدة",
  "صنعاء",
  "تعز",
  "لحج",
  "مأرب",
  "حضرموت",
  "المهرة",
];
const phoneValid = (v: string) => /^\+967(70|71|73|77|78)\d{7}$/.test(v);
const fmtDate = (v?: string | null) =>
  v
    ? new Intl.DateTimeFormat("ar-YE", { dateStyle: "medium" }).format(
        new Date(v),
      )
    : "غير محدد";
const timeAgo = (v?: string | null) => {
  if (!v) return "";
  const mins = Math.max(1, Math.round((Date.now() - new Date(v).getTime()) / 60000));
  if (mins < 60) return `منذ ${mins} دقيقة`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours === 1 ? "منذ ساعة" : `منذ ${hours} ساعات`;
  const days = Math.round(hours / 24);
  return days === 1 ? "أمس" : `منذ ${days} أيام`;
};
const photoSrc = (fileUrl: string) =>
  fileUrl.startsWith("/objects/") ? `/api/storage${fileUrl}` : fileUrl;
function ReportPhoto({
  photos,
  size = 40,
}: {
  photos?: { fileUrl: string }[];
  size?: number;
}) {
  return (
    <div className="photo">
      {photos?.[0]?.fileUrl ? (
        <img src={photoSrc(photos[0].fileUrl)} alt="صورة مرتبطة بالبلاغ" />
      ) : (
        <UserRound size={size} aria-hidden="true" />
      )}
    </div>
  );
}
const statusText: Record<string, string> = {
  PENDING_REVIEW: "بانتظار المراجعة",
  SEARCHING: "جارٍ البحث",
  FOUND: "تم العثور",
  REJECTED: "غير مقبول",
  CLOSED: "مغلق",
  CONFIRMED: "تم التأكيد",
  DISMISSED: "مرفوض",
};
/* ===== Athar visual identity: flat cartoon illustrations (inline SVG) ===== */
function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="logopin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12959B" /><stop offset=".55" stopColor="#087F83" /><stop offset="1" stopColor="#1355A5" />
        </linearGradient>
      </defs>
      <path d="M24 40S9 28.5 9 17.5a15 15 0 1 1 30 0C39 28.5 24 40 24 40Z" fill="url(#logopin)" />
      <circle cx="24" cy="14.5" r="4.6" fill="#fff" />
      <path d="M14.8 24.6c2.6-3.4 5.6-5.1 9.2-5.1s6.6 1.7 9.2 5.1c-2.9 1.9-6 2.8-9.2 2.8s-6.3-.9-9.2-2.8Z" fill="#fff" />
      <ellipse cx="24" cy="42.5" rx="8" ry="2.4" fill="none" stroke="#3D82A7" strokeWidth="1.7" />
      <ellipse cx="24" cy="42.5" rx="4.6" ry="1.4" fill="none" stroke="#087F83" strokeWidth="1.3" />
    </svg>
  );
}
function HeroArt() {
  return (
    <svg className="heroart" viewBox="0 0 680 460" role="img" aria-label="رسم توضيحي من تصميم أثر: شعار دبوس الموقع وامرأة تحمل صورة ورجل يشير إلى هاتف فيه خريطة بحث">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E1EFF5" /><stop offset=".6" stopColor="#F4FAFD" /><stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id="pin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12959B" /><stop offset=".55" stopColor="#087F83" /><stop offset="1" stopColor="#1355A5" />
        </linearGradient>
      </defs>
      <path d="M30 84Q180 16 350 30t300 54v296q0 54-54 54H84q-54 0-54-54Z" fill="url(#sky)" />
      <path d="M30 150q120-44 250-18t370-22v270q0 54-54 54H84q-54 0-54-54Z" fill="#fff" opacity=".65" />
      {/* logo pin, matching splash */}
      <g className="floaty">
        <path d="M340 196S262 128 262 74a78 78 0 1 1 156 0c0 54-78 122-78 122Z" fill="url(#pin)" transform="translate(0 6)" />
        <circle cx="340" cy="66" r="24" fill="#fff" />
        <path d="M292 118c13-18 29-27 48-27s35 9 48 27c-15 10-31 15-48 15s-33-5-48-15Z" fill="#fff" />
        <ellipse cx="340" cy="210" rx="42" ry="11" fill="none" stroke="#3D82A7" strokeWidth="5" />
        <ellipse cx="340" cy="210" rx="24" ry="6.5" fill="none" stroke="#087F83" strokeWidth="4" />
      </g>
      {/* pale city silhouettes */}
      <g fill="#D7E6EF">
        <rect x="86" y="286" width="42" height="128" rx="4"/><rect x="136" y="252" width="34" height="162" rx="4"/>
        <rect x="512" y="270" width="38" height="144" rx="4"/><rect x="556" y="306" width="30" height="108" rx="4"/>
      </g>
      <g fill="#fff" opacity=".8">
        <rect x="98" y="304" width="9" height="13" rx="4"/><rect x="98" y="330" width="9" height="13" rx="4"/>
        <rect x="147" y="272" width="9" height="13" rx="4"/><rect x="147" y="300" width="9" height="13" rx="4"/>
        <rect x="524" y="290" width="9" height="13" rx="4"/><rect x="524" y="318" width="9" height="13" rx="4"/>
      </g>
      {/* ID card sign */}
      <g>
        <rect x="104" y="238" width="34" height="44" rx="6" fill="#fff" stroke="#CFE0EA" strokeWidth="3"/>
        <circle cx="121" cy="254" r="7" fill="#B9CFDE"/><path d="M110 274c3-6 7-9 11-9s8 3 11 9Z" fill="#B9CFDE"/>
        <path d="M121 282v34" stroke="#CFE0EA" strokeWidth="5" strokeLinecap="round"/>
      </g>
      <ellipse cx="340" cy="424" rx="252" ry="15" fill="#E3EEF4" />
      {/* woman holding photo card */}
      <g>
        <path d="M196 414c0-58 8-118 34-118s34 60 34 118Z" fill="#1B1C20" />
        <ellipse cx="230" cy="322" rx="21" ry="27" fill="#FAD1B6" />
        <path d="M209 322c0-22 9-34 21-34s21 12 21 34c0 4-1 8-3 11 1-16-6-27-18-27s-19 11-18 27c-2-3-3-7-3-11Z" fill="#1B1C20" />
        <rect x="202" y="348" width="56" height="46" rx="7" fill="#fff" stroke="#087F83" strokeWidth="3.5"/>
        <circle cx="230" cy="364" r="9" fill="#3D82A7"/><path d="M216 388c4-8 8-12 14-12s10 4 14 12Z" fill="#087F83"/>
        <rect x="214" y="388" width="32" height="4" rx="2" fill="#CFE0EA"/>
        <path d="M196 356q-16 22-12 44l18 4q-2-24 6-40Z" fill="#1B1C20" />
        <rect x="176" y="388" width="22" height="28" rx="5" fill="#B87642" />
      </g>
      {/* man pointing at phone */}
      <g>
        <circle cx="368" cy="292" r="21" fill="#F3BF9B" />
        <path d="M347 290c0-15 9-24 21-24s21 9 21 24c0 3-1 6-2 8-1-10-8-16-19-16s-18 6-19 16c-1-2-2-5-2-8Z" fill="#2E241F" />
        <path d="M356 306q12 8 24 0l-3 12q-9 5-18 0Z" fill="#2E241F" />
        <path d="M338 414V348q0-30 30-30t30 30v66Z" fill="#3D82A7" />
        <path d="M392 340q34-4 52 10" stroke="#3D82A7" strokeWidth="17" strokeLinecap="round" fill="none" />
        <circle cx="448" cy="352" r="9" fill="#F3BF9B" />
        <path d="M344 342q-14 30-10 58" stroke="#35708F" strokeWidth="16" strokeLinecap="round" fill="none" />
        <path d="M350 414v-34M386 414v-34" stroke="#142C46" strokeWidth="15" strokeLinecap="round" />
      </g>
      {/* big phone with map route */}
      <g className="floaty-delay">
        <rect x="456" y="238" width="128" height="182" rx="24" fill="#fff" stroke="#142C46" strokeWidth="6"/>
        <path d="M462 300h116M462 356h116M504 244v170M546 244v170" stroke="#E1EFF5" strokeWidth="5"/>
        <path d="M492 392q-8-44 22-62t18-58" fill="none" stroke="#087F83" strokeWidth="6" strokeDasharray="1 13" strokeLinecap="round"/>
        <path d="M534 300s-22-19-22-34a22 22 0 1 1 44 0c0 15-22 34-22 34Z" fill="url(#pin)" />
        <circle cx="534" cy="265" r="8" fill="#fff" />
        <circle cx="548" cy="388" r="15" fill="#E1EFF5" stroke="#087F83" strokeWidth="5"/>
        <path d="M559 399l13 13" stroke="#087F83" strokeWidth="6" strokeLinecap="round"/>
      </g>
      {/* teal leaves */}
      <g fill="#12959B">
        <path d="M96 420q26-26 52-22-6 26-34 30-14 2-18-8Z"/><path d="M128 424q10-30 36-38 2 28-20 42Z" opacity=".75"/>
        <path d="M560 424q24-24 48-20-6 24-32 28-13 2-16-8Z" opacity=".85"/>
      </g>
      <g fill="#087F83"><circle cx="150" cy="170" r="6" opacity=".6"/><circle cx="548" cy="150" r="7" opacity=".5"/></g>
      <path d="M566 196l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#D6A95D" />
    </svg>
  );
}
function MiniArt({ kind }: { kind: "auth" | "empty" | "success" }) {
  if (kind === "success")
    return (
      <svg className="miniart" viewBox="0 0 320 190" aria-hidden="true">
        <circle cx="160" cy="92" r="66" fill="#DFF2EC" />
        <circle cx="160" cy="92" r="82" fill="none" stroke="#087F83" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" opacity=".5" className="spin-slow" />
        <path d="M160 152S104 112 104 74a56 56 0 1 1 112 0c0 38-56 78-56 78Z" fill="#087F83" />
        <circle cx="160" cy="76" r="34" fill="#fff" />
        <path d="M142 78l13 13 25-27" fill="none" stroke="#087F83" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M52 44l4 11 11 4-11 4-4 11-4-11-11-4 11-4ZM272 36l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#D6A95D" />
        <circle cx="66" cy="140" r="7" fill="#087F83" opacity=".65" /><circle cx="258" cy="146" r="8" fill="#D6A95D" />
        <path d="M40 168q60-20 120-6t120-4" fill="none" stroke="#BFE3D2" strokeWidth="8" strokeLinecap="round" />
      </svg>
    );
  if (kind === "empty")
    return (
      <svg className="miniart" viewBox="0 0 320 190" aria-hidden="true">
        <ellipse cx="160" cy="162" rx="104" ry="14" fill="#DDEBE4" />
        <circle cx="138" cy="88" r="52" fill="#BFE8EA" opacity=".5" />
        <circle cx="138" cy="88" r="52" fill="none" stroke="#10243A" strokeWidth="12" />
        <path d="M176 126l44 44" stroke="#10243A" strokeWidth="17" strokeLinecap="round" />
        <path d="M108 64a36 36 0 0 1 22-16" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        <path d="M138 104c-4-8-16-9-19-3-4 8 4 15 19 23 15-8 23-15 19-23-3-6-15-5-19 3Z" fill="#087F83" />
        <path d="M238 52s-24-20-24-36a24 24 0 1 1 48 0c0 16-24 36-24 36Z" fill="#D6A95D" transform="translate(0 34)" />
        <circle cx="238" cy="50" r="9" fill="#fff" />
        <path d="M52 40l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#087F83" opacity=".75" />
        <circle cx="282" cy="128" r="7" fill="#087F83" opacity=".6" /><circle cx="44" cy="132" r="6" fill="#D6A95D" />
      </svg>
    );
  return (
    <svg className="miniart" viewBox="0 0 320 190" aria-hidden="true">
      <circle cx="160" cy="94" r="70" fill="#10243A" />
      <circle cx="160" cy="94" r="84" fill="none" stroke="#D6A95D" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" opacity=".65" className="spin-slow" />
      <path d="M160 150S112 116 112 82a48 48 0 1 1 96 0c0 34-48 68-48 68Z" fill="#fff" />
      <circle cx="160" cy="78" r="15" fill="#10243A" />
      <path d="M136 112c6-11 14-16 24-16s18 5 24 16c-7 6-15 9-24 9s-17-3-24-9Z" fill="#087F83" />
      <circle cx="206" cy="46" r="17" fill="#D6A95D" stroke="#fff" strokeWidth="4" />
      <path d="M198 46l6 6 11-12" fill="none" stroke="#10243A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="58" cy="52" r="7" fill="#087F83" opacity=".7" /><circle cx="268" cy="140" r="8" fill="#087F83" opacity=".55" />
      <path d="M44 142l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#D6A95D" />
    </svg>
  );
}
function DecoShapes() {
  return (
    <svg className="deco" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 84Q200 30 420 66t420 6 360-30v78H0Z" fill="#fff" opacity=".06" />
      <path d="M0 104Q260 52 520 84t680-16v52H0Z" fill="#087F83" opacity=".35" />
      <g fill="#D6A95D"><circle cx="180" cy="38" r="5"/><circle cx="980" cy="30" r="6" opacity=".8"/><circle cx="640" cy="22" r="4" opacity=".7"/></g>
    </svg>
  );
}
function Status({ value }: { value: string }) {
  const cls =
    value === "FOUND" || value === "CONFIRMED"
      ? "found"
      : value === "SEARCHING"
        ? "searching"
        : value === "REJECTED" || value === "DISMISSED"
          ? "rejected"
          : value === "CLOSED"
            ? "closed"
            : "pending";
  const Icon =
    value === "FOUND" || value === "CONFIRMED"
      ? CircleCheck
      : value === "REJECTED" || value === "DISMISSED"
        ? CircleX
        : value === "CLOSED"
          ? Archive
          : value === "SEARCHING"
            ? Search
            : Clock3;
  return (
    <span className={`status ${cls}`}>
      <Icon aria-hidden="true" />
      {statusText[value] || value}
    </span>
  );
}
function Busy({ label = "جارٍ تحميل المعلومات" }: { label?: string }) {
  return (
    <div className="card" aria-live="polite">
      <div className="skeleton" />
      <p className="sub">{label}</p>
    </div>
  );
}
function Failure({ retry }: { retry: () => void }) {
  return (
    <div className="alert error" role="alert">
      تعذر تحميل المعلومات. تحقق من الاتصال ثم حاول مجدداً{" "}
      <button className="btn small" onClick={retry}>
        إعادة المحاولة
      </button>
    </div>
  );
}
function Empty({
  title = "لا توجد نتائج",
  body = "ستظهر المعلومات هنا عند توفرها",
  icon: Icon = FileSearch,
  actions,
}: {
  title?: string;
  body?: string;
  icon?: any;
  actions?: ReactNode;
}) {
  return (
    <div className="card empty">
      <MiniArt kind="empty" />
      <h3>{title}</h3>
      <p>{body}</p>
      {actions && <div className="emptyactions">{actions}</div>}
    </div>
  );
}
function Field({
  label,
  children,
  wide = false,
  hint,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
  hint?: string;
}) {
  return (
    <div className={`field ${wide ? "wide" : ""}`}>
      <label>{label}</label>
      {children}
      {hint && <small>{hint}</small>}
    </div>
  );
}
function Shell({ children }: { children: ReactNode }) {
  const [path] = useLocation();
  const { data: user } = useGetCurrentUser({ query: { retry: false } });
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = user?.role;
  const nav = [
    ["/", "الرئيسية"],
    ["/reports", "بلاغات البحث"],
    ...(role === "REPORTER"
      ? ([
          ["/report/new", "تقديم بلاغ"],
          ["/my-reports", "بلاغاتي"],
          ["/notifications", "الإشعارات"],
          ["/profile", "حسابي"],
        ] as string[][])
      : role === "AUTHORITY"
        ? ([
            ["/report/new", "تقديم بلاغ"],
            ["/notifications", "الإشعارات"],
            ["/profile", "حسابي"],
          ] as string[][])
        : role === "ADMIN"
          ? ([
              ["/notifications", "الإشعارات"],
              ["/profile", "حسابي"],
            ] as string[][])
          : []),
  ];
  if (role === "AUTHORITY")
    nav.push(
      ["/authority", "لوحة الجهة"],
      ["/authority/reports", "إدارة البلاغات"],
      ["/authority/matches", "المطابقات"],
      ["/authority/map", "الخريطة"],
      ["/authority/messages", "الرسائل"],
    );
  if (role === "ADMIN")
    nav.push(
      ["/admin", "الإدارة"],
      ["/admin/users", "المستخدمون"],
      ["/admin/permissions", "الصلاحيات"],
    );
  return (
    <>
      <header className="topbar">
        <div className="topinner">
          <Link href="/" className="brand">
            <span className="mark"><LogoMark /></span>
            <span>
              أثَر<small>منصة البلاغات الإنسانية</small>
            </span>
          </Link>
          <button
            className="iconbtn menubtn"
            aria-label="القائمة"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <Menu size={21} />
          </button>
          <nav className={`navlinks ${mobileOpen ? "open" : ""}`}>
            {nav.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={path === href ? "active" : ""}
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="authnav">
            {user ? (
              <>
                <span className="username">{user.fullName.split(" ")[0]}</span>
                <button
                  className="iconbtn"
                  title="تسجيل الخروج"
                  onClick={() => {
                    localStorage.removeItem(tokenKey);
                    queryClient.clear();
                    location.assign("/");
                  }}
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn small">
                  دخول
                </Link>
                <Link href="/register" className="btn primary small">
                  إنشاء حساب
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main>{children}</main>
      <nav className="bottomnav" aria-label="التنقل الرئيسي">
        {(role === "AUTHORITY"
          ? ([
              ["/", "الرئيسية", Home],
              ["/authority/reports", "البلاغات", ClipboardList],
              ["/authority/matches", "المطابقات", FileSearch],
              ["/authority/messages", "التواصل", MessageCircle],
              ["/profile", "حسابي", UserRound],
            ] as const)
          : role === "ADMIN"
            ? ([
                ["/", "الرئيسية", Home],
                ["/admin", "الإدارة", Shield],
                ["/admin/users", "المستخدمون", Users],
                ["/notifications", "التنبيهات", Bell],
                ["/profile", "حسابي", UserRound],
              ] as const)
            : role === "REPORTER"
              ? ([
                  ["/", "الرئيسية", Home],
                  ["/reports", "البلاغات", ClipboardList],
                  ["/report/new", "تقديم بلاغ", FilePlus2],
                  ["/notifications", "التنبيهات", Bell],
                  ["/profile", "حسابي", UserRound],
                ] as const)
              : ([
                  ["/", "الرئيسية", Home],
                  ["/reports", "البلاغات", ClipboardList],
                  ["/report/new", "تقديم بلاغ", FilePlus2],
                  ["/login", "حسابي", UserRound],
                ] as const)
        ).map(([href, label, Icon]) => (
          <Link
            key={href}
            href={href}
            className={
              path === href || (href !== "/" && path.startsWith(href))
                ? "active"
                : ""
            }
          >
            <Icon size={22} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
      <footer className="footer"><DecoShapes />
        <div className="footerinner">
          <div>
            <strong className="footerbrand"><span className="mark small"><LogoMark size={24} /></span> أثَر | ATHAR</strong>
            <div>معاً نبحث، وبأمانة نحفظ الأثر.</div>
          </div>
          <div>
            خصوصية المبلّغين أولوية: بيانات التواصل لا تظهر في البلاغات العامة.
          </div>
          <div>خدمة إنسانية لليمن</div>
        </div>
      </footer>
    </>
  );
}
function PublicHome() {
  const { data: health } = useHealthCheck();
  const {
    data: page,
    isLoading,
    error,
    refetch,
  } = useListPublicReports({ page: 1, pageSize: 24 });
  const [chip, setChip] = useState("all");
  const items = page?.items ?? [];
  const chips: [string, string, (r: PublicReport) => boolean][] = [
    ["all", "الكل", () => true],
    ["urgent", "عاجل", (r) => r.isUrgent],
    ["children", "أطفال", (r) => r.age !== null && r.age < 18],
    ["elderly", "كبار السن", (r) => r.age !== null && r.age >= 60],
    [
      "found",
      "تم العثور عليهم",
      (r) => r.status === "FOUND" || r.reportType === "FOUND_PERSON",
    ],
  ];
  const visible = items
    .filter(chips.find(([k]) => k === chip)?.[2] ?? (() => true))
    .slice(0, 6);
  return (
    <div className="page">
      <section className="welcome hero">
        <div className="herocopy">
        <div className="welcomerow">
          <div className="welcometitle">
            <span className="welcomeicon">
              <HeartHandshake size={27} aria-hidden="true" />
            </span>
            <div>
              <h1>أهلاً بك في أثَر</h1>
              <p>معاً نساعد في إعادة المفقودين إلى عائلاتهم — كل بلاغ يقرّبنا من لمّ شمل عائلة</p>
            </div>
          </div>
          <span className="activepill">
            <span className="dot" />
            {page?.total ?? 0} حالة منشورة
          </span>
        </div>
        <div className="actionrow">
          <Link href="/report/new?type=MISSING" className="btn primary">
            <UserSearch size={20} aria-hidden="true" /> الإبلاغ عن مفقود
          </Link>
          <Link href="/report/new?type=FOUND_PERSON" className="btn found">
            <HandHeart size={20} aria-hidden="true" /> الإبلاغ عن العثور
          </Link>
        </div>
        <div className="herotrust">
          <span><ShieldCheck size={16} aria-hidden="true" /> بلاغات مراجعة وموثّقة</span>
          <span><LockKeyhole size={16} aria-hidden="true" /> بيانات التواصل محمية</span>
          <span><HeartHandshake size={16} aria-hidden="true" /> قناة آمنة مع الجهة المختصة</span>
        </div>
        </div>
        <HeroArt />
      </section>
      <div className="chips" style={{ marginTop: 18 }} role="tablist" aria-label="تصفية البلاغات">
        {chips.map(([key, label, test]) => (
          <button
            key={key}
            role="tab"
            aria-selected={chip === key}
            className={`chip ${chip === key ? "active" : ""}`}
            onClick={() => setChip(key)}
          >
            {label}
            <span className="count">{items.filter(test).length}</span>
          </button>
        ))}
      </div>
      <div className="sectionhead" style={{ marginTop: 10 }}>
        <div>
          <h2>أحدث البلاغات</h2>
          <p className="sub">بلاغات معتمدة من الجهات المختصة، بمعلومات عامة فقط.</p>
        </div>
        <Link className="detailslink" href="/reports">
          عرض الكل <ChevronLeft size={16} aria-hidden="true" />
        </Link>
      </div>
      {isLoading ? (
        <div className="grid">
          <div className="card reportcard skeleton" />
          <div className="card reportcard skeleton" />
        </div>
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : visible.length ? (
        <div className="grid">
          {visible.map((r) => (
            <PublicCard key={r.id} r={r} />
          ))}
        </div>
      ) : (
        <Empty
          title="لا توجد بلاغات في هذا التصنيف حالياً"
          body="عند اعتماد بلاغات جديدة ستظهر هنا. يمكنك تقديم بلاغ جديد أو تصفح كل البلاغات."
          actions={
            <>
              <Link href="/report/new" className="btn primary">
                <Plus size={18} aria-hidden="true" /> تقديم بلاغ جديد
              </Link>
              <Link href="/reports" className="btn found">
                <Compass size={18} aria-hidden="true" /> استكشاف البلاغات
              </Link>
            </>
          }
        />
      )}
      <div className="privacy" style={{ marginTop: 22 }}>
        <LockKeyhole size={18} aria-hidden="true" />
        <span>
          لا نعرض رقم هاتف المبلّغ أو اسمه في صفحات البحث العامة، وتتم مراجعة
          البلاغ قبل نشره.
        </span>
      </div>
      <section className="sectionhead">
        <div>
          <h2>كيف يساعدك أثَر؟</h2>
          <p className="sub">خطوات واضحة، ومعلومات تصل لمن يستطيع المساعدة.</p>
        </div>
        <span className="tag info">
          <ShieldCheck size={15} aria-hidden="true" /> اتصال المنصة{" "}
          {health?.status === "ok" ? "متاح" : health?.status || "جارٍ التحقق"}
        </span>
      </section>
      <div className="grid">
        <article className="card feature">
          <div className="featureicon">
            <FilePlus2 aria-hidden="true" />
          </div>
          <div>
            <h3>قدّم بلاغاً آمناً</h3>
            <p>أدخل وصفاً مفيداً ومكاناً واضحاً، وسنتعامل مع التفاصيل بحساسية.</p>
          </div>
        </article>
        <article className="card feature">
          <div className="featureicon">
            <FileSearch aria-hidden="true" />
          </div>
          <div>
            <h3>ابحث في البلاغات</h3>
            <p>تصفّح البلاغات المنشورة بعد اعتمادها من الجهات المختصة.</p>
          </div>
        </article>
        <article className="card feature">
          <div className="featureicon">
            <HeartHandshake aria-hidden="true" />
          </div>
          <div>
            <h3>أرسل معلومة موثوقة</h3>
            <p>شارك ما تعرفه عبر القنوات الآمنة دون نشر بيانات شخصية.</p>
          </div>
        </article>
      </div>
    </div>
  );
}
function PublicCard({ r }: { r: PublicReport }) {
  return (
    <Link href={`/reports/${r.id}`} className="card reportcard">
      <ReportPhoto photos={r.photos} />
      <div className="reportbody">
        <div className="namerow">
          <h3>{r.personName}</h3>
          <BadgeCheck size={17} className="seal" aria-label="بلاغ موثّق" />
          <span
            className={`tag ${r.reportType === "FOUND_PERSON" ? "info" : "warning"}`}
            style={{ marginRight: "auto" }}
          >
            {r.reportType === "MISSING" ? "مفقود" : "تم العثور"}
          </span>
        </div>
        <div className="reportmeta">
          <span>
            <UserRound size={14} aria-hidden="true" />
            {r.age !== null ? `${r.age} سنة` : "العمر غير محدد"}
          </span>
          <span>
            <MapPin size={14} aria-hidden="true" />
            {r.governorate}
          </span>
          <span>
            <Clock3 size={14} aria-hidden="true" />
            {fmtDate(r.incidentDate)}
          </span>
        </div>
        <p className="reportdesc">
          {r.clothing || r.address}
          {r.clothing && r.address ? ` · ${r.address}` : ""}
        </p>
        <div className="reportfoot">
          <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>
            <Status value={r.status} />
            {r.isUrgent && (
              <span className="tag danger">
                <Siren size={13} aria-hidden="true" /> عاجل
              </span>
            )}
          </span>
          <span className="detailslink">
            التفاصيل <ChevronLeft size={15} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
function PublicReports() {
  const [search, setSearch] = useState("");
  const [gov, setGov] = useState("");
  const [kind, setKind] = useState("");
  const params = useMemo(
    () => ({
      page: 1,
      pageSize: 24,
      ...(search ? { search } : {}),
      ...(gov ? { governorate: gov } : {}),
      ...(kind ? { type: kind as any } : {}),
    }),
    [search, gov, kind],
  );
  const { data, isLoading, error, refetch } = useListPublicReports(params);
  const { data: all } = useListPublicReports({ page: 1, pageSize: 100 });
  const allItems = all?.items ?? [];
  const kindChips: [string, string, number][] = [
    ["", "الكل", all?.total ?? 0],
    [
      "MISSING",
      "مفقودون",
      allItems.filter((r) => r.reportType === "MISSING").length,
    ],
    [
      "FOUND_PERSON",
      "تم العثور عليهم",
      allItems.filter((r) => r.reportType === "FOUND_PERSON").length,
    ],
  ];
  return (
    <div className="page">
      <div className="sectionhead" style={{ marginTop: 4 }}>
        <div>
          <span className="eyebrow">
            <ClipboardList size={15} aria-hidden="true" /> سجل البلاغات الموثقة
          </span>
          <h1 className="title">البلاغات</h1>
          <p className="sub">
            بلاغات معتمدة فقط. معلومات المبلّغ ووسائل التواصل غير معروضة.
          </p>
        </div>
      </div>
      <div className="searchbar">
        <div className="searchwrap">
          <Search size={19} aria-hidden="true" />
          <input
            className="searchbox"
            aria-label="ابحث بالاسم أو المدينة أو رقم البلاغ"
            placeholder="ابحث بالاسم، المدينة، أو رقم البلاغ…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="searchbox"
          aria-label="المحافظة"
          value={gov}
          onChange={(e) => setGov(e.target.value)}
        >
          <option value="">كل المحافظات</option>
          {governorates.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      <div className="chips" role="tablist" aria-label="نوع البلاغ">
        {kindChips.map(([value, label, count]) => (
          <button
            key={label}
            role="tab"
            aria-selected={kind === value}
            className={`chip ${kind === value ? "active" : ""}`}
            onClick={() => setKind(value)}
          >
            {label}
            <span className="count">{count}</span>
          </button>
        ))}
        <span className="tag" style={{ marginRight: "auto", alignSelf: "center" }}>
          <Filter size={14} aria-hidden="true" />
          {data?.total ?? 0} نتيجة
        </span>
      </div>
      {isLoading ? (
        <div className="grid" style={{ marginTop: 10 }}>
          <div className="card reportcard skeleton" />
          <div className="card reportcard skeleton" />
        </div>
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : data?.items?.length ? (
        <div className="grid" style={{ marginTop: 10 }}>
          {data.items.map((r) => (
            <PublicCard key={r.id} r={r} />
          ))}
        </div>
      ) : (
        <Empty
          title="لا توجد بلاغات مسجلة حالياً في هذا النطاق"
          body="لم نعثر على نتائج مطابقة لبحثك. يمكنك تسجيل بلاغ فوري أو إعادة تعيين عوامل التصفية."
          actions={
            <>
              <Link href="/report/new" className="btn primary">
                <Plus size={18} aria-hidden="true" /> تقديم بلاغ جديد
              </Link>
              <button
                className="btn found"
                onClick={() => {
                  setSearch("");
                  setGov("");
                  setKind("");
                }}
              >
                <Compass size={18} aria-hidden="true" /> إعادة تعيين البحث
              </button>
            </>
          }
        />
      )}
    </div>
  );
}
function StageBar({ status }: { status: string }) {
  const stages = ["تم الاستلام", "قيد التدقيق", "البحث الميداني", "تم لمّ الشمل"];
  const current =
    status === "FOUND" || status === "CLOSED"
      ? 4
      : status === "SEARCHING"
        ? 3
        : status === "PENDING_REVIEW"
          ? 2
          : 1;
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <strong style={{ color: "var(--navy)", fontSize: 15 }}>
          المراحل الرئيسية للبلاغ
        </strong>
        <span className="tag">
          {status === "REJECTED"
            ? "غير مقبول"
            : `المرحلة ${current} من 4`}
        </span>
      </div>
      <div className="stages">
        {stages.map((label, i) => {
          const n = i + 1;
          const cls =
            status === "REJECTED"
              ? ""
              : n < current || current === 4
                ? "done"
                : n === current
                  ? "current"
                  : "";
          return (
            <div key={label} className={`stage ${cls}`}>
              <span className="stagedot">
                {cls === "done" ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <span style={{ fontSize: 12, fontWeight: 700 }}>{n}</span>
                )}
              </span>
              {label}
            </div>
          );
        })}
      </div>
    </div>
  );
}
function PublicDetail() {
  const { id = "" } = useParams();
  const {
    data: r,
    isLoading,
    error,
    refetch,
  } = useGetPublicReport(id, {
    query: { queryKey: ["/api/public/reports", id], enabled: !!id },
  });
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (error || !r)
    return (
      <div className="page">
        <Failure retry={() => refetch()} />
      </div>
    );
  return (
    <div className="page">
      <Link href="/reports" className="btn small no-print">
        <ChevronRight size={16} aria-hidden="true" /> العودة للبلاغات
      </Link>
      <div className="split" style={{ marginTop: 16 }}>
        <div style={{ display: "grid", gap: 16 }}>
          <section className="card">
            <div className="identity">
              <ReportPhoto photos={r.photos} size={46} />
              <div style={{ minWidth: 0 }}>
                <div className="badgerow">
                  <Status value={r.status} />
                  <span className="tag gold">
                    <ShieldCheck size={14} aria-hidden="true" /> بلاغ موثّق
                  </span>
                  {r.isUrgent && (
                    <span className="tag danger">
                      <Siren size={13} aria-hidden="true" /> عاجل
                    </span>
                  )}
                </div>
                <h1>{r.personName}</h1>
                <p className="sub" style={{ margin: 0 }}>
                  {r.reportType === "MISSING"
                    ? "بلاغ عن مفقود"
                    : "بلاغ عن شخص عُثر عليه"}{" "}
                  · <span className="refcode">#{r.referenceCode}</span>
                </p>
                <div className="reportmeta" style={{ marginTop: 8 }}>
                  <span>
                    <UserRound size={15} aria-hidden="true" />
                    العمر {r.age !== null ? `${r.age} عاماً` : "غير محدد"}
                  </span>
                  <span>
                    <MapPin size={15} aria-hidden="true" />
                    {r.address}، {r.governorate}
                  </span>
                  <span>
                    <Clock3 size={15} aria-hidden="true" />
                    {fmtDate(r.incidentDate)}
                  </span>
                </div>
              </div>
            </div>
            <div style={{ borderTop: "1px solid var(--line)", marginTop: 18, paddingTop: 16 }}>
              <StageBar status={r.status} />
            </div>
          </section>
          <section className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 18 }}>
                <ClipboardList
                  size={19}
                  aria-hidden="true"
                  style={{ verticalAlign: "middle", marginLeft: 7, color: "var(--teal)" }}
                />
                بيانات البلاغ التفصيلية
              </h2>
              <span className="tag">محدّث ومطابق</span>
            </div>
            <div className="formgrid infogrid">
              <Info label="الاسم الكامل" value={r.personName} />
              <Info
                label="العمر والجنس"
                value={`${r.age !== null ? `${r.age} سنة` : "العمر غير محدد"} · ${genderLabel(r.gender)}`}
              />
              <Info
                label="مكان وتاريخ الواقعة"
                value={`${r.address}، ${r.governorate} · ${fmtDate(r.incidentDate)}`}
              />
              <Info label="الملابس والعلامات" value={r.clothing || "غير مذكور"} />
              <Info
                label="علامات مميزة"
                value={r.distinguishingMarks || "غير مذكور"}
              />
              <Info
                label="الحالة الصحية"
                value={r.healthCondition || "غير مذكور"}
              />
            </div>
          </section>
          <section className="card" style={{ padding: 14 }}>
            <h2 style={{ fontSize: 18, margin: "4px 6px 12px" }}>
              <MapPin
                size={19}
                aria-hidden="true"
                style={{ verticalAlign: "middle", marginLeft: 7, color: "var(--teal)" }}
              />
              آخر مكان معروف
            </h2>
            <OSMMap
              lat={r.latitude}
              lon={r.longitude}
              address={`${r.address}، ${r.governorate}`}
            />
          </section>
        </div>
        <aside style={{ display: "grid", gap: 16 }}>
          <div className="card">
            <div className="featureicon">
              <ShieldCheck aria-hidden="true" />
            </div>
            <h3 style={{ marginTop: 12 }}>معلومات التواصل محفوظة</h3>
            <p className="sub">
              لحماية الأسرة، لا تظهر بيانات المبلّغ علناً. إذا كانت لديك معلومة
              مؤكدة، قدّم إفادة عثور وستصل إلى الجهة المختصة لمراجعتها
              ومطابقتها.
            </p>
            <div className="privacy" style={{ marginTop: 14 }}>
              <LockKeyhole size={17} aria-hidden="true" />
              <span>لا ترسل بيانات حساسة في التعليقات العامة.</span>
            </div>
          </div>
          <div className="bottomactions no-print" style={{ marginTop: 0 }}>
            <span className="secureline">
              <LockKeyhole size={15} aria-hidden="true" />
              الاتصال آمن ومحمي دون الكشف عن أرقام الهواتف
            </span>
            <Link href="/report/new?type=FOUND_PERSON" className="btn primary">
              <Eye size={18} aria-hidden="true" /> تقديم إفادة أو معلومة
            </Link>
            <Link href="/reports" className="btn">
              <ClipboardList size={18} aria-hidden="true" /> تصفح بلاغات أخرى
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
function Info({
  label,
  value,
  wide,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={`infotile ${wide ? "wide" : ""}`}>
      <small>{label}</small>
      <strong>{value || "غير محدد"}</strong>
    </div>
  );
}
function genderLabel(v: string) {
  return v === "MALE" ? "ذكر" : v === "FEMALE" ? "أنثى" : "غير محدد";
}
function Auth({ register = false }: { register?: boolean }) {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const login = useLogin();
  const signup = useRegisterReporter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    identifier: "",
    phone: "+967",
    email: "",
    password: "",
  });
  const busy = login.isPending || signup.isPending;
  function submit(e: any) {
    e.preventDefault();
    setError("");
    if (register) {
      if (form.fullName.trim().length < 2)
        return setError("يرجى إدخال الاسم الكامل.");
      if (!phoneValid(form.phone))
        return setError(
          "أدخل رقماً يمنياً صحيحاً بصيغة +967 متبوعاً بالبادئة والرقم.",
        );
      if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password))
        return setError(
          "كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على حرف ورقم.",
        );
      signup.mutate(
        {
          data: {
            fullName: form.fullName,
            phone: form.phone,
            email: form.email || null,
            password: form.password,
          },
        },
        {
          onSuccess: (r) => {
            localStorage.setItem(tokenKey, r.token);
            qc.setQueryData(getGetCurrentUserQueryKey(), r.user);
            setLocation("/my-reports");
          },
          onError: (e: any) => {
            const m = e?.data?.message;
            setError(
              Array.isArray(m)
                ? m.join(" ")
                : typeof m === "string"
                  ? m
                  : "تعذر إنشاء الحساب. تحقق من البيانات وحاول مرة أخرى.",
            );
          },
        },
      );
    } else
      login.mutate(
        { data: { identifier: form.identifier, password: form.password } },
        {
          onSuccess: (r) => {
            localStorage.setItem(tokenKey, r.token);
            qc.setQueryData(getGetCurrentUserQueryKey(), r.user);
            setLocation(
              r.user.role === "ADMIN"
                ? "/admin"
                : r.user.role === "AUTHORITY"
                  ? "/authority"
                  : "/my-reports",
            );
          },
          onError: () => setError("بيانات الدخول غير صحيحة أو تعذر الاتصال."),
        },
      );
  }
  return (
    <div className="page">
      <div className="authwrap">
        <div className="card authcard">
          <MiniArt kind="auth" />
          <h1>{register ? "إنشاء حساب المبلّغ" : "تسجيل الدخول"}</h1>
          <p className="sub">
            {register
              ? "تُستخدم بياناتك للتواصل الآمن بشأن البلاغ فقط."
              : "أدخل بياناتك للمتابعة بأمان"}
          </p>
          {error && <div className="alert error">{error}</div>}
          <form onSubmit={submit}>
            {register && (
              <Field label="الاسم الكامل">
                <input
                  required
                  minLength={2}
                  placeholder="مثال: أحمد محمد العلي"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                />
              </Field>
            )}
            <Field
              label={
                register
                  ? "رقم الهاتف اليمني"
                  : "رقم الهاتف أو البريد الإلكتروني"
              }
              hint={
                register
                  ? "صيغة الهاتف: +967 ثم إحدى البادئات المعتمدة 70، 71، 73، 77، 78"
                  : "رقم الهاتف أو البريد المسجل"
              }
            >
              <input
                required
                value={register ? form.phone : form.identifier}
                dir="ltr"
                style={{ textAlign: "right" }}
                placeholder={
                  register ? "+9677XXXXXXXX" : "رقم الهاتف أو البريد"
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    [register ? "phone" : "identifier"]: e.target.value,
                  })
                }
              />
            </Field>
            {register && (
              <Field label="البريد الإلكتروني (اختياري)">
                <input
                  type="email"
                  dir="ltr"
                  style={{ textAlign: "right" }}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </Field>
            )}
            <Field
              label="كلمة المرور"
              hint={
                register
                  ? "8 أحرف على الأقل، وتحتوي على حرف ورقم"
                  : undefined
              }
            >
              <input
                type="password"
                required
                minLength={register ? 8 : 1}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </Field>
            <button
              className="btn primary"
              style={{ width: "100%" }}
              disabled={busy}
            >
              {busy ? "جارٍ الإرسال…" : register ? "إنشاء الحساب" : "دخول آمن"}
            </button>
          </form>
          <div className="reassure">
            <ShieldCheck size={20} aria-hidden="true" />
            <span>
              تم حماية بياناتك وخصوصيتك وفق أعلى معايير الأمان، ولا تظهر
              بيانات التواصل للعموم أبداً.
            </span>
          </div>
          <p className="authswitch">
            {register ? "لديك حساب؟ " : "ليس لديك حساب؟ "}
            <Link href={register ? "/login" : "/register"}>
              {register ? "تسجيل الدخول" : "إنشاء حساب"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
const initialReport: ReportInput = {
  reportType: "MISSING",
  personName: "",
  age: null,
  gender: "UNKNOWN",
  clothing: "",
  distinguishingMarks: "",
  healthCondition: "",
  incidentDate: new Date().toISOString().slice(0, 10),
  governorate: "",
  address: "",
  latitude: null,
  longitude: null,
  contactName: "",
  contactPhone: "",
  secondaryPhone: null,
  isStillWithReporter: null,
  transferredTo: null,
  transferredAt: null,
};
function ReportCreate() {
  const preset = new URLSearchParams(location.search).get("type");
  const presetType =
    preset === "MISSING" || preset === "FOUND_PERSON" ? preset : null;
  const [type, setType] = useState<"MISSING" | "FOUND_PERSON" | null>(
    presetType,
  );
  const [form, setForm] = useState<ReportInput>({
    ...initialReport,
    ...(presetType ? { reportType: presetType } : {}),
  });
  const [step, setStep] = useState(presetType ? 2 : 1);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [created, setCreated] = useState<Report | null>(null);
  const create = useCreateReport();
  const uploadUrl = useRequestUploadUrl();
  const addPhoto = useAddReportPhoto();
  const qc = useQueryClient();
  const set = (k: keyof ReportInput, v: any) =>
    setForm((f) => ({ ...f, [k]: v }));
  const busy = create.isPending || uploadUrl.isPending || addPhoto.isPending;
  if (created)
    return (
      <div className="page">
        <div className="authwrap" style={{ maxWidth: 560 }}>
          <div className="card successcard">
            <MiniArt kind="success" />
            <span className="tag">
              <span className="badge-dot" /> تم إرسال البلاغ بنجاح
            </span>
            <h1>تم استلام البلاغ وتثبيته</h1>
            <p className="sub">
              يجري تدقيق البيانات لضمان سرعة الاستجابة وتفعيل الدعم الميداني
              فوراً.
            </p>
            {error && <div className="alert error">{error}</div>}
            <div className="refbox">
              <div>
                <small>رقم المرجع المعتمد</small>
                <strong>#{created.referenceCode}</strong>
              </div>
              <button
                className="btn small"
                onClick={() =>
                  navigator.clipboard?.writeText(created.referenceCode)
                }
              >
                <Copy size={15} aria-hidden="true" /> نسخ
              </button>
            </div>
            <h3 style={{ textAlign: "right", margin: "0 0 4px" }}>
              الخطوات التالية للبلاغ
            </h3>
            <div className="nextsteps">
              <div className="nextstep">
                <span className="featureicon">
                  <ShieldCheck aria-hidden="true" />
                </span>
                <div>
                  <h3>التدقيق والمراجعة</h3>
                  <p>مراجعة البلاغ وتطابقه مع الجهات المعنية وفرق البحث.</p>
                </div>
                <span className="tag warning">جارٍ الآن</span>
              </div>
              <div className="nextstep">
                <span className="featureicon">
                  <BellRing aria-hidden="true" />
                </span>
                <div>
                  <h3>التنبيهات الذكية</h3>
                  <p>إشعارك عند أي مطابقة محتملة أو تحديث على الحالة.</p>
                </div>
                <span className="tag info">لاحقاً</span>
              </div>
              <div className="nextstep">
                <span className="featureicon">
                  <Compass aria-hidden="true" />
                </span>
                <div>
                  <h3>المتابعة الحية</h3>
                  <p>تحديث لحظي لحالة البحث وسجل المشاهدات المعتمدة.</p>
                </div>
                <span className="tag info">لاحقاً</span>
              </div>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              <Link
                className="btn primary"
                href={`/my-reports/${created.id}`}
              >
                تتبع حالة البلاغ <ChevronLeft size={17} aria-hidden="true" />
              </Link>
              <Link className="btn" href="/">
                <Home size={17} aria-hidden="true" /> العودة للرئيسية
              </Link>
            </div>
            <p className="sub" style={{ marginTop: 16, fontSize: 13 }}>
              <LockKeyhole
                size={14}
                aria-hidden="true"
                style={{ verticalAlign: "middle", marginLeft: 5 }}
              />
              بياناتك محمية ولا تظهر للعموم
            </p>
          </div>
        </div>
      </div>
    );
  return (
    <div className="page">
      <span className="eyebrow">
        <ShieldCheck size={15} aria-hidden="true" /> إبلاغ آمن
      </span>
      <h1 className="title">
        {type === "FOUND_PERSON"
          ? "تقديم بلاغ عثور"
          : type === "MISSING"
            ? "تقديم بلاغ فقدان"
            : "تقديم بلاغ جديد"}
      </h1>
      <p className="sub">
        الخطوة {step} من 3 · أدخل المعلومات التي تساعد في البحث، ويمكنك مراجعة
        التفاصيل قبل الإرسال.
      </p>
      <div className="stepbar">
        {["نوع البلاغ", "المعلومات", "المراجعة والإرسال"].map((label, i) => (
          <div
            key={label}
            className={`step ${step === i + 1 ? "active" : step > i + 1 ? "done" : ""}`}
          >
            <span className="stepnum">
              {step > i + 1 ? <Check size={16} aria-hidden="true" /> : i + 1}
            </span>
            {label}
          </div>
        ))}
      </div>
      <div className="progressline" aria-hidden="true">
        <span style={{ width: `${(step / 3) * 100}%` }} />
      </div>
      {error && <div className="alert error">{error}</div>}
      {step === 1 ? (
        <div className="grid">
          <button
            className="card feature"
            style={{ gridColumn: "span 6", padding: 24 }}
            onClick={() => {
              setType("MISSING");
              set("reportType", "MISSING");
              setStep(2);
            }}
          >
            <div className="featureicon">
              <UserSearch aria-hidden="true" />
            </div>
            <div>
              <h3>أبحث عن شخص مفقود</h3>
              <p>للإبلاغ عن شخص انقطع الاتصال به أو فُقد.</p>
            </div>
          </button>
          <button
            className="card feature"
            style={{ gridColumn: "span 6", padding: 24 }}
            onClick={() => {
              setType("FOUND_PERSON");
              set("reportType", "FOUND_PERSON");
              setStep(2);
            }}
          >
            <div className="featureicon blue">
              <HandHeart aria-hidden="true" />
            </div>
            <div>
              <h3>عُثر على شخص</h3>
              <p>للإبلاغ عن شخص يحتاج إلى المساعدة أو لم يُعرف ذويه.</p>
            </div>
          </button>
        </div>
      ) : step === 2 ? (
        <div className="card">
          <div className="privacy">
            <ShieldCheck size={19} aria-hidden="true" />
            <span>
              تُشفّر بيانات البلاغ وتُعالج وفق أعلى معايير الخصوصية، وبيانات
              التواصل سرية ولا تظهر في صفحة البلاغ العامة.
            </span>
          </div>
          <div className="formgrid" style={{ marginTop: 18 }}>
            <h3 className="wide" style={{ margin: "2px 0 12px" }}>
              البيانات الشخصية
            </h3>
            <Field label="الاسم الكامل *">
              <input
                required
                value={form.personName}
                onChange={(e) => set("personName", e.target.value)}
              />
            </Field>
            <Field label="العمر التقريبي">
              <input
                type="number"
                min="0"
                max="120"
                value={form.age ?? ""}
                onChange={(e) =>
                  set(
                    "age",
                    e.target.value === "" ? null : Number(e.target.value),
                  )
                }
              />
            </Field>
            <Field label="الجنس *">
              <div className="segmented" role="group" aria-label="الجنس">
                {(
                  [
                    ["MALE", "ذكر"],
                    ["FEMALE", "أنثى"],
                    ["UNKNOWN", "غير محدد"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={form.gender === value}
                    className={form.gender === value ? "active" : ""}
                    onClick={() => set("gender", value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
            <h3 className="wide" style={{ margin: "8px 0 12px" }}>
              الموقع والزمان
            </h3>
            <Field label="تاريخ الواقعة *">
              <input
                required
                type="date"
                value={form.incidentDate}
                onChange={(e) => set("incidentDate", e.target.value)}
              />
            </Field>
            <Field label="المحافظة *">
              <select
                required
                value={form.governorate}
                onChange={(e) => set("governorate", e.target.value)}
              >
                <option value="">اختر المحافظة</option>
                {governorates.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </Field>
            <Field label="العنوان أو آخر مكان معروف *">
              <input
                required
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
              />
            </Field>
            <Field label="تحديد الموقع على الخريطة" wide>
              <LocationPicker
                latitude={form.latitude}
                longitude={form.longitude}
                onChange={(latitude, longitude) =>
                  setForm((current) => ({ ...current, latitude, longitude }))
                }
              />
            </Field>
            <h3 className="wide" style={{ margin: "8px 0 12px" }}>
              الأوصاف والعلامات
            </h3>
            <Field label="الملابس">
              <textarea
                value={form.clothing}
                onChange={(e) => set("clothing", e.target.value)}
                placeholder="اللون، النوع، تفاصيل واضحة"
              />
            </Field>
            <Field label="علامات مميزة">
              <textarea
                value={form.distinguishingMarks}
                onChange={(e) => set("distinguishingMarks", e.target.value)}
              />
            </Field>
            <Field label="الحالة الصحية">
              <textarea
                value={form.healthCondition}
                onChange={(e) => set("healthCondition", e.target.value)}
              />
            </Field>
            <h3 className="wide" style={{ margin: "8px 0 12px" }}>
              بيانات التواصل
            </h3>
            <Field label="اسم المبلّغ *">
              <input
                required
                value={form.contactName}
                onChange={(e) => set("contactName", e.target.value)}
              />
            </Field>
            <Field label="رقم التواصل *">
              <input
                required
                dir="ltr"
                value={form.contactPhone}
                placeholder="+9677XXXXXXXX"
                onChange={(e) => set("contactPhone", e.target.value)}
              />
            </Field>
            <Field label="رقم بديل (اختياري)">
              <input
                dir="ltr"
                value={form.secondaryPhone || ""}
                onChange={(e) => set("secondaryPhone", e.target.value || null)}
              />
            </Field>
            {type === "FOUND_PERSON" && (
              <>
                <Field label="هل لا يزال الشخص معك؟">
                  <select
                    value={String(form.isStillWithReporter ?? "")}
                    onChange={(e) =>
                      set(
                        "isStillWithReporter",
                        e.target.value === ""
                          ? null
                          : e.target.value === "true",
                      )
                    }
                  >
                    <option value="">اختر</option>
                    <option value="true">نعم</option>
                    <option value="false">لا</option>
                  </select>
                </Field>
                <Field label="تم التسليم إلى">
                  <input
                    value={form.transferredTo || ""}
                    onChange={(e) =>
                      set("transferredTo", e.target.value || null)
                    }
                  />
                </Field>
                <Field label="تاريخ التسليم">
                  <input
                    type="datetime-local"
                    value={form.transferredAt || ""}
                    onChange={(e) =>
                      set("transferredAt", e.target.value || null)
                    }
                  />
                </Field>
              </>
            )}
            <Field
              label="إحداثيات اختيارية"
              hint="يمكن تركها فارغة وإدخال العنوان يدوياً."
            >
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  aria-label="خط العرض"
                  placeholder="خط العرض"
                  type="number"
                  value={form.latitude ?? ""}
                  onChange={(e) =>
                    set(
                      "latitude",
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                />
                <input
                  aria-label="خط الطول"
                  placeholder="خط الطول"
                  type="number"
                  value={form.longitude ?? ""}
                  onChange={(e) =>
                    set(
                      "longitude",
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                />
              </div>
            </Field>
            <Field label="صورة حديثة وواضحة (حتى 3 ميغابايت للصورة)" wide>
              <div className="uploadbox">
                <span className="featureicon">
                  <FilePlus2 aria-hidden="true" />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ color: "var(--navy)", fontSize: 14.5 }}>
                    رفع صورة
                  </strong>
                  <div className="sub" style={{ margin: 0, fontSize: 13 }}>
                    الصورة الواضحة ترفع نسبة المطابقة والتعرف الميداني.{" "}
                    <span className="tag">مشفرة وآمنة</span>
                  </div>
                  <input
                    type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) =>
                  (() => {
                    const picked = Array.from(e.target.files || []);
                    if (
                      picked.some(
                        (f) =>
                          f.size > 3145728 ||
                          !["image/jpeg", "image/png", "image/webp"].includes(
                            f.type,
                          ),
                      )
                    ) {
                      alert(
                        "الصور المقبولة JPEG أو PNG أو WebP وبحجم لا يتجاوز 3 ميغابايت.",
                      );
                      e.currentTarget.value = "";
                      return;
                    }
                    setFiles(picked);
                  })()
                }
              />
                  <small>
                    تُرفع الصور إلى مساحة التخزين الآمنة، ثم تُرفق بالبلاغ.
                  </small>
                </div>
              </div>
            </Field>
          </div>
          <div
            className="toolbar"
            style={{ justifyContent: "space-between", marginTop: 10 }}
          >
            <button className="btn" onClick={() => setStep(1)}>
              السابق
            </button>
            <button
              className="btn primary"
              onClick={() => {
                setError("");
                if (
                  form.personName.trim().length < 2 ||
                  !form.governorate ||
                  !form.address ||
                  !form.contactName ||
                  !phoneValid(form.contactPhone) ||
                  (form.secondaryPhone && !phoneValid(form.secondaryPhone))
                ) {
                  setError(
                    "أكمل الاسم والمحافظة والعنوان وبيانات المبلّغ، وتحقق من رقم الهاتف اليمني.",
                  );
                  return;
                }
                setStep(3);
              }}
            >
              متابعة الخطوة التالية <ChevronLeft size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="card">
          <h2>راجع المعلومات قبل الإرسال</h2>
          <p className="sub">بيانات المبلّغ محفوظة ولا تظهر للعامة.</p>
          <div className="formgrid infogrid">
            {[
              ["نوع البلاغ", type === "MISSING" ? "مفقود" : "شخص عُثر عليه"],
              ["الاسم", form.personName],
              ["العمر", form.age ?? "غير محدد"],
              ["المحافظة", form.governorate],
              ["الموقع", form.address],
              ["رقم التواصل", form.contactPhone],
              ["الصور", files.length + " صورة"],
            ].map(([a, b]) => (
              <Info key={String(a)} label={String(a)} value={String(b)} />
            ))}
          </div>
          <div
            className="toolbar"
            style={{ justifyContent: "space-between", marginTop: 16 }}
          >
            <button className="btn" onClick={() => setStep(2)}>
              تعديل
            </button>
            <button
              className="btn primary"
              disabled={busy}
              onClick={() => {
                if (!confirm("هل تريد إرسال هذا البلاغ للمراجعة؟")) return;
                setError("");
                create.mutate(
                  { data: form },
                  {
                    onSuccess: async (report) => {
                      try {
                        for (const f of files) {
                          const signed = await uploadUrl.mutateAsync({
                            data: {
                              name: f.name,
                              size: f.size,
                              contentType: f.type as any,
                            },
                          });
                          const up = await fetch(signed.uploadURL, {
                            method: "PUT",
                            headers: { "Content-Type": f.type },
                            body: f,
                          });
                          if (!up.ok) throw new Error("تعذر رفع الصورة");
                          await addPhoto.mutateAsync({
                            id: report.id,
                            data: {
                              fileUrl: signed.objectPath,
                              mimeType: f.type as any,
                              sizeBytes: f.size,
                              isPrimary: files[0] === f,
                            },
                          });
                        }
                        setCreated(report);
                        qc.invalidateQueries({
                          queryKey: getListMyReportsQueryKey(),
                        });
                      } catch {
                        setCreated(report);
                        setError(
                          "تم استلام البلاغ، لكن تعذر إرفاق إحدى الصور. يمكنك متابعة البلاغ دونها.",
                        );
                      }
                    },
                    onError: () =>
                      setError(
                        "تعذر إرسال البلاغ. تحقق من اتصالك وحاول مرة أخرى.",
                      ),
                  },
                );
              }}
            >
              {busy ? "جارٍ إرسال البلاغ…" : "إرسال للمراجعة"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
function MyReports() {
  const { data, isLoading, error, refetch } = useListMyReports({
    page: 1,
    pageSize: 50,
  });
  return (
    <div className="page">
      <div className="sectionhead" style={{ marginTop: 4 }}>
        <div>
          <span className="eyebrow">
            <ClipboardList size={15} aria-hidden="true" /> مساحة المبلّغ
          </span>
          <h1 className="title">بلاغاتي</h1>
          <p className="sub">تابع حالة البلاغات وتواصل مع فريق المراجعة.</p>
        </div>
        <Link href="/report/new" className="btn primary">
          <Plus size={17} aria-hidden="true" /> بلاغ جديد
        </Link>
      </div>
      {isLoading ? (
        <Busy />
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : data?.items?.length ? (
        <div className="grid">
          {data.items.map((r) => (
            <Link
              key={r.id}
              href={`/my-reports/${r.id}`}
              className="card reportcard"
            >
              <ReportPhoto photos={r.photos} />
              <div className="reportbody">
                <div className="namerow">
                  <h3>{r.personName}</h3>
                  <span
                    className={`tag ${r.reportType === "FOUND_PERSON" ? "info" : "warning"}`}
                    style={{ marginRight: "auto" }}
                  >
                    {r.reportType === "MISSING" ? "مفقود" : "تم العثور"}
                  </span>
                </div>
                <div className="reportmeta">
                  <span>
                    <MapPin size={14} aria-hidden="true" />
                    {r.governorate}
                  </span>
                  <span>
                    <Clock3 size={14} aria-hidden="true" />
                    {timeAgo(r.createdAt)}
                  </span>
                  <span className="refcode">#{r.referenceCode}</span>
                </div>
                <p className="reportdesc">{r.address}</p>
                <div className="reportfoot">
                  <Status value={r.status} />
                  <span className="detailslink">
                    التفاصيل <ChevronLeft size={15} aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <Empty
          title="لم تقدم أي بلاغ بعد"
          body="ابدأ بتسجيل بلاغ، وسنساعدك على متابعة كل تحديث."
          actions={
            <Link href="/report/new" className="btn primary">
              <Plus size={18} aria-hidden="true" /> تقديم بلاغ جديد
            </Link>
          }
        />
      )}
    </div>
  );
}
function MessagePanel({
  id,
  readOnly = false,
}: {
  id: string;
  readOnly?: boolean;
}) {
  const {
    data: msgs,
    isLoading,
    error,
    refetch,
  } = useListReportMessages(id, {
    query: { queryKey: getListReportMessagesQueryKey(id), enabled: !!id },
  });
  const { data: me } = useGetCurrentUser({ query: { retry: false } });
  const send = useSendReportMessage();
  const [text, setText] = useState("");
  return (
    <div className="card chatcard">
      <h3 style={{ margin: 0 }}>
        <MessageCircle
          size={19}
          aria-hidden="true"
          style={{ verticalAlign: "middle", marginLeft: 7, color: "var(--teal)" }}
        />
        التواصل الآمن
      </h3>
      <div className="securestrip">
        <LockKeyhole size={16} aria-hidden="true" />
        قناة آمنة · هويات وأرقام الهواتف محمية بالكامل
      </div>
      {isLoading ? (
        <div className="skeleton" />
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : msgs?.length ? (
        <div className="chatlist">
          {msgs.map((m) => {
            const mine = me ? m.senderId === me.id : m.senderRole !== "AUTHORITY";
            return (
              <div className={`bubble ${mine ? "mine" : ""}`} key={m.id}>
                <span className="who">
                  {mine
                    ? "أنت"
                    : `${m.senderName} · ${m.senderRole === "AUTHORITY" ? "الجهة المختصة" : "المبلّغ"}`}
                </span>
                <div className="text">{m.content}</div>
                <time>
                  {fmtDate(m.createdAt)} · {timeAgo(m.createdAt)}
                </time>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="sub">لا توجد رسائل بعد. ابدأ المحادثة برسالة واضحة ومختصرة.</p>
      )}
      {readOnly ? (
        <div className="alert" role="status">
          هذه المحادثة للقراءة فقط بعد إغلاق البلاغ أو رفضه.
        </div>
      ) : (
        <form
          className="chatform"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            send.mutate(
              { id, data: { content: text.trim() } },
              {
                onSuccess: () => {
                  setText("");
                  queryClient.invalidateQueries({
                    queryKey: getListReportMessagesQueryKey(id),
                  });
                },
              },
            );
          }}
        >
          <textarea
            aria-label="رسالة للفريق"
            maxLength={1000}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب رسالتك هنا…"
          />
          <button
            className="sendbtn"
            aria-label="إرسال الرسالة"
            disabled={send.isPending || !text.trim()}
          >
            <Send size={20} aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  );
}
function MyReportDetail() {
  const { id = "" } = useParams();
  const {
    data: r,
    isLoading,
    error,
    refetch,
  } = useGetReport(id, {
    query: { queryKey: ["/api/reports", id], enabled: !!id },
  });
  const { data: sightings } = useListSightings(id, {
    query: { queryKey: getListSightingsQueryKey(id), enabled: !!id },
  });
  const update = useUpdateReport();
  const archive = useArchiveReport();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (error || !r)
    return (
      <div className="page">
        <Failure retry={() => refetch()} />
      </div>
    );
  const begin = () => {
    setForm({
      personName: r.personName,
      age: r.age,
      gender: r.gender,
      clothing: r.clothing,
      distinguishingMarks: r.distinguishingMarks,
      healthCondition: r.healthCondition,
      incidentDate: r.incidentDate.slice(0, 10),
      governorate: r.governorate,
      address: r.address,
      contactName: r.contactName,
      contactPhone: r.contactPhone,
      secondaryPhone: r.secondaryPhone,
    });
    setEditing(true);
  };
  return (
    <div className="page">
      <Link href="/my-reports" className="btn small no-print">
        العودة لبلاغاتي
      </Link>
      <div className="sectionhead">
        <div>
          <div className="eyebrow">{r.referenceCode}</div>
          <h1 className="title">{r.personName}</h1>
          <p className="sub">تاريخ البلاغ {fmtDate(r.createdAt)}</p>
        </div>
        <Status value={r.status} />
      </div>
      <div className="toolbar no-print" style={{ marginBottom: 16 }}>
        <button className="btn" onClick={begin}>
          <Pencil size={16} /> تعديل البيانات
        </button>
        <button
          className="btn danger"
          onClick={() => {
            if (confirm("أرشفة هذا البلاغ؟ لن يظهر ضمن البلاغات النشطة."))
              archive.mutate(
                { id },
                { onSuccess: () => location.assign("/my-reports") },
              );
          }}
        >
          <Archive size={16} /> أرشفة
        </button>
        <button className="btn" onClick={() => window.print()}>
          <Printer size={16} /> طباعة الملخص
        </button>
      </div>
      {editing && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3>تعديل البلاغ</h3>
          <div className="formgrid">
            {[
              ["personName", "اسم الشخص"],
              ["age", "العمر"],
              ["governorate", "المحافظة"],
              ["address", "العنوان"],
              ["clothing", "الملابس"],
              ["distinguishingMarks", "علامات مميزة"],
              ["healthCondition", "الحالة الصحية"],
              ["contactName", "اسم المبلّغ"],
              ["contactPhone", "رقم التواصل"],
            ].map(([key, label]) => (
              <Field key={key} label={label}>
                <input
                  value={form[key] ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [key]:
                        key === "age"
                          ? e.target.value
                            ? Number(e.target.value)
                            : null
                          : e.target.value,
                    })
                  }
                />
              </Field>
            ))}
          </div>
          <div className="toolbar">
            <button
              className="btn primary"
              onClick={() => {
                if (!phoneValid(form.contactPhone)) {
                  alert("رقم الهاتف غير صحيح");
                  return;
                }
                update.mutate(
                  { id, data: form },
                  {
                    onSuccess: () => {
                      setEditing(false);
                      refetch();
                    },
                  },
                );
              }}
              disabled={update.isPending}
            >
              حفظ التعديلات
            </button>
            <button className="btn" onClick={() => setEditing(false)}>
              إلغاء
            </button>
          </div>
        </div>
      )}
      <div className="card" style={{ marginBottom: 16 }}>
        <StageBar status={r.status} />
      </div>
      <div className="split">
        <section className="card">
          <h2>ملخص البلاغ</h2>
          <div className="formgrid infogrid">
            {[
              ["النوع", r.reportType === "MISSING" ? "مفقود" : "شخص عُثر عليه"],
              ["العمر", r.age ? `${r.age} سنة` : "غير محدد"],
              ["الجنس", genderLabel(r.gender)],
              ["المحافظة", r.governorate],
              ["الموقع", r.address],
              ["الملابس", r.clothing || "غير مذكور"],
              ["علامات مميزة", r.distinguishingMarks || "غير مذكور"],
              ["الحالة الصحية", r.healthCondition || "غير مذكور"],
            ].map(([a, b]) => (
              <Info
                key={a}
                label={a}
                value={b}
                wide={
                  a === "الموقع" ||
                  a === "الملابس" ||
                  a === "علامات مميزة" ||
                  a === "الحالة الصحية"
                }
              />
            ))}
          </div>
          <div className="sectionhead">
            <h3>سجل الحالة</h3>
          </div>
          <div className="timeline">
            {r.history?.map((h) => (
              <div className="timelineitem" key={h.id}>
                <strong>
                  <Status value={h.toStatus} />
                </strong>
                <small>
                  {fmtDate(h.createdAt)} · {h.changedByName}
                </small>
                {h.note && <p>{h.note}</p>}
              </div>
            ))}
          </div>
          <h3>الإفادات الميدانية</h3>
          {sightings?.length ? (
            sightings.map((s) => (
              <div className="alert" key={s.id}>
                <strong>{s.address}</strong>
                <div>
                  {fmtDate(s.seenAt)} · {s.note}
                </div>
              </div>
            ))
          ) : (
            <p className="sub">لا توجد إفادات مسجلة.</p>
          )}
        </section>
        <aside>
          <MessagePanel
            id={id}
            readOnly={r.status === "CLOSED" || r.status === "REJECTED"}
          />
        </aside>
      </div>
    </div>
  );
}
function AuthorityHome() {
  const { data: d, isLoading, error, refetch } = useGetAuthorityDashboard();
  const { data: reports } = useListReports({ page: 1, pageSize: 8 });
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (error)
    return (
      <div className="page">
        <Failure retry={() => refetch()} />
      </div>
    );
  const trend = d?.trends ?? [];
  const maxTrend = Math.max(1, ...trend.map((entry) => entry.reports));
  return (
    <div className="page">
      <div className="sectionhead">
        <div>
          <div className="eyebrow">بوابة الجهات المختصة</div>
          <h1 className="title">لوحة المتابعة</h1>
          <p className="sub">نظرة يومية على البلاغات والمهام ذات الأولوية.</p>
        </div>
        <Link className="btn primary" href="/authority/reports">
          <ClipboardList size={17} /> إدارة البلاغات
        </Link>
      </div>
      <div className="stats">
        {[
          ["إجمالي البلاغات", d?.totalReports],
          ["بانتظار المراجعة", d?.pendingReports],
          ["قيد البحث", d?.searchingReports],
          ["بلاغات عاجلة", d?.urgentReports],
        ].map(([label, value]) => (
          <div className="stat" key={label}>
            <label>{label}</label>
            <strong>{value ?? "—"}</strong>
          </div>
        ))}
      </div>
      <div className="grid">
        <section className="card" style={{ gridColumn: "span 7" }}>
          <div className="sectionhead" style={{ margin: "0 0 12px" }}>
            <h3>أحدث البلاغات</h3>
            <Link href="/authority/reports" className="btn small">
              عرض الكل
            </Link>
          </div>
          {reports?.items?.length ? (
            <div className="tablewrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>المرجع</th>
                    <th>الشخص</th>
                    <th>المحافظة</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.items.slice(0, 6).map((r) => (
                    <tr key={r.id}>
                      <td>
                        <Link href={`/authority/reports/${r.id}`}>
                          {r.referenceCode}
                        </Link>
                      </td>
                      <td>{r.personName}</td>
                      <td>{r.governorate}</td>
                      <td>
                        <Status value={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="لا توجد بلاغات" body="ستظهر البلاغات الجديدة هنا." />
          )}
        </section>
        <section className="card" style={{ gridColumn: "span 5" }}>
          <h3>المطابقات المحتملة</h3>
          <div className="stat">
            <label>بانتظار المراجعة</label>
            <strong>{d?.pendingMatches ?? 0}</strong>
          </div>
          <div className="stat" style={{ marginTop: 10 }}>
            <label>تم تأكيدها</label>
            <strong>{d?.confirmedMatches ?? 0}</strong>
          </div>
          <Link
            className="btn teal"
            href="/authority/matches"
            style={{ marginTop: 12 }}
          >
            مراجعة المطابقات <ChevronLeft size={15} />
          </Link>
        </section>
        <section className="card" style={{ gridColumn: "span 12" }}>
          <div className="sectionhead" style={{ margin: "0 0 12px" }}>
            <div>
              <h3>البلاغات الجديدة خلال 30 يوماً</h3>
              <p className="sub">عدد البلاغات المسجلة يومياً من قاعدة البيانات.</p>
            </div>
            <strong>{trend.reduce((sum, entry) => sum + entry.reports, 0)}</strong>
          </div>
          {trend.length ? (
            <div className="trendbars" aria-label="مخطط البلاغات اليومية">
              {trend.map((entry, index) => (
                <div className="trendbar" key={entry.date}>
                  <span
                    className="trendbar-fill"
                    style={{
                      height: `${Math.max(3, (entry.reports / maxTrend) * 100)}%`,
                    }}
                    title={`${entry.date}: ${entry.reports}`}
                    aria-label={`${entry.date}: ${entry.reports} بلاغ`}
                  />
                  {(index === 0 || index === trend.length - 1 || index % 6 === 0) && (
                    <small>{entry.date.slice(5)}</small>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="sub">لا توجد بيانات يومية بعد.</p>
          )}
        </section>
        <section className="card" style={{ gridColumn: "span 12" }}>
          <h3>آخر النشاطات</h3>
          {d?.recentActivity?.length ? (
            <div className="timeline">
              {d.recentActivity.map((a) => (
                <div className="timelineitem" key={a.id}>
                  <strong>{a.summary}</strong>
                  <small>
                    {a.actorName} · {fmtDate(a.createdAt)}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p className="sub">لا توجد نشاطات حديثة.</p>
          )}
        </section>
      </div>
    </div>
  );
}
function AuthorityReports() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const params = useMemo(
    () => ({
      page: 1,
      pageSize: 60,
      ...(search ? { search } : {}),
      ...(status ? { status: status as any } : {}),
    }),
    [search, status],
  );
  const { data, isLoading, error, refetch } = useListReports(params);
  return (
    <div className="page">
      <div className="sectionhead">
        <div>
          <div className="eyebrow">إدارة الحالات</div>
          <h1 className="title">البلاغات</h1>
          <p className="sub">راجع التفاصيل واتخذ إجراءً موثقاً لكل بلاغ.</p>
        </div>
      </div>
      <div className="card toolbar">
        <input
          className="searchbox"
          placeholder="الاسم أو رقم البلاغ"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="searchbox"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">جميع الحالات</option>
          {Object.entries(statusText)
            .slice(0, 5)
            .map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
        </select>
        <span className="tag">
          <ClipboardList size={15} />
          {data?.total ?? 0} بلاغ
        </span>
      </div>
      {isLoading ? (
        <Busy />
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : data?.items?.length ? (
        <div className="card tablewrap" style={{ marginTop: 16 }}>
          <table className="table">
            <thead>
              <tr>
                <th>المرجع</th>
                <th>الشخص</th>
                <th>النوع</th>
                <th>المحافظة</th>
                <th>الحالة</th>
                <th>تاريخ البلاغ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.referenceCode}
                    {r.isUrgent && (
                      <span className="tag danger" style={{ marginRight: 5 }}>
                        <Siren size={13} />
                        عاجل
                      </span>
                    )}
                  </td>
                  <td>{r.personName}</td>
                  <td>{r.reportType === "MISSING" ? "مفقود" : "عُثر عليه"}</td>
                  <td>{r.governorate}</td>
                  <td>
                    <Status value={r.status} />
                  </td>
                  <td>{fmtDate(r.createdAt)}</td>
                  <td>
                    <Link
                      className="btn small"
                      href={`/authority/reports/${r.id}`}
                    >
                      فتح
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title="لا توجد بلاغات مطابقة" />
      )}
    </div>
  );
}
function AuthorityReportDetail() {
  const { id = "" } = useParams();
  const {
    data: r,
    isLoading,
    error,
    refetch,
  } = useGetReport(id, {
    query: { queryKey: ["/api/reports", id], enabled: !!id },
  });
  const { data: sights, refetch: refetchS } = useListSightings(id, {
    query: { queryKey: getListSightingsQueryKey(id), enabled: !!id },
  });
  const change = useChangeReportStatus();
  const urgency = useSetReportUrgency();
  const createS = useCreateSighting();
  const [sighting, setSighting] = useState({
    address: "",
    seenAt: new Date().toISOString().slice(0, 16),
    note: "",
  });
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (error || !r)
    return (
      <div className="page">
        <Failure retry={() => refetch()} />
      </div>
    );
  const updateStatus = (value: string) => {
    const noteText = prompt(
      value === "REJECTED"
        ? "أدخل سبب الرفض (10 أحرف على الأقل):"
        : "أضف ملاحظة اختيارية لهذا التحديث:",
    );
    if (noteText === null) return;
    if (value === "REJECTED" && noteText.trim().length < 10) {
      alert("سبب الرفض يجب أن يتكون من 10 أحرف على الأقل.");
      return;
    }
    const actionLabels: Record<string, string> = {
      SEARCHING: "إعادة البلاغ إلى البحث",
      FOUND: "تأكيد العثور على الشخص",
      REJECTED: "رفض البلاغ",
      CLOSED: "إغلاق البلاغ",
    };
    if (!confirm(`هل تريد ${actionLabels[value] ?? "تحديث الحالة"}؟`)) return;
    change.mutate(
      {
        id,
        data: {
          status: value as any,
          note: noteText || null,
          closureReason: value === "CLOSED" ? noteText : null,
        },
      },
      { onSuccess: () => refetch() },
    );
  };
  const statusActions: Record<string, [string, string][]> = {
    PENDING_REVIEW: [
      ["SEARCHING", "اعتماد وبدء البحث"],
      ["REJECTED", "رفض البلاغ"],
    ],
    SEARCHING: [["FOUND", "تم العثور"]],
    FOUND: [
      ["CLOSED", "إغلاق البلاغ"],
      ["SEARCHING", "إعادة فتح البحث"],
    ],
    CLOSED: [["SEARCHING", "إعادة فتح البحث"]],
    REJECTED: [],
  };
  return (
    <div className="page">
      <div className="toolbar no-print">
        <Link className="btn small" href="/authority/reports">
          العودة للقائمة
        </Link>
        <button className="btn" onClick={() => window.print()}>
          <Printer size={16} /> طباعة
        </button>
        <button
          className="btn"
          onClick={() => {
            if (
              confirm(r.isUrgent ? "إزالة علامة الاستعجال؟" : "وضع علامة عاجل؟")
            )
              urgency.mutate(
                { id, data: { isUrgent: !r.isUrgent } },
                { onSuccess: () => refetch() },
              );
          }}
        >
          <Siren size={16} />
          {r.isUrgent ? "إلغاء العاجل" : "تحديد كعاجل"}
        </button>
      </div>
      <div className="sectionhead">
        <div>
          <div className="eyebrow">
            {r.referenceCode} ·{" "}
            {r.reportType === "MISSING" ? "مفقود" : "شخص عُثر عليه"}
          </div>
          <h1 className="title">{r.personName}</h1>
          <p className="sub">
            مقدم البلاغ: {r.contactName} · {r.contactPhone}
          </p>
        </div>
        <Status value={r.status} />
      </div>
      <div className="toolbar no-print" style={{ marginBottom: 18 }}>
        {(statusActions[r.status] ?? []).map(([v, t]) => (
          <button
            key={v}
            className={`btn small ${v === "FOUND" ? "teal" : v === "REJECTED" ? "danger" : ""}`}
            onClick={() => updateStatus(v)}
            disabled={change.isPending}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <StageBar status={r.status} />
      </div>
      <div className="split">
        <section className="card">
          <h2>تفاصيل البلاغ</h2>
          <div className="formgrid infogrid">
            {[
              ["العمر", r.age ? `${r.age} سنة` : "غير محدد"],
              ["الجنس", genderLabel(r.gender)],
              ["المحافظة", r.governorate],
              ["العنوان", r.address],
              ["تاريخ الواقعة", fmtDate(r.incidentDate)],
              ["الملابس", r.clothing || "غير مذكور"],
              ["علامات مميزة", r.distinguishingMarks || "غير مذكور"],
              ["الحالة الصحية", r.healthCondition || "غير مذكور"],
              ["رقم بديل", r.secondaryPhone || "غير محدد"],
              [
                "حالة التسليم",
                r.isStillWithReporter === null
                  ? "غير محدد"
                  : r.isStillWithReporter
                    ? "مع المبلّغ"
                    : "تم التسليم",
              ],
              ["تم التسليم إلى", r.transferredTo || "غير محدد"],
            ].map(([a, b]) => (
              <Info
                key={a}
                label={a}
                value={b}
                wide={[
                  "العنوان",
                  "الملابس",
                  "علامات مميزة",
                  "الحالة الصحية",
                ].includes(a)}
              />
            ))}
          </div>
          {r.photos?.length > 0 && (
            <>
              <h3>الصور المرفقة</h3>
              <div className="toolbar">
                {r.photos.map((p) => (
                  <img
                    key={p.id}
                    src={
                      p.fileUrl.startsWith("/objects/")
                        ? `/api/storage${p.fileUrl}`
                        : p.fileUrl
                    }
                    alt="صورة مرتبطة بالبلاغ"
                    style={{
                      width: 120,
                      height: 100,
                      objectFit: "cover",
                      borderRadius: 10,
                    }}
                  />
                ))}
              </div>
            </>
          )}
          <h3>سجل الحالة</h3>
          <div className="timeline">
            {r.history?.map((h) => (
              <div className="timelineitem" key={h.id}>
                <Status value={h.toStatus} />
                <small>
                  {fmtDate(h.createdAt)} · {h.changedByName}
                </small>
                {h.note && <p>{h.note}</p>}
              </div>
            ))}
          </div>
          <div className="sectionhead">
            <h3>إفادات ميدانية</h3>
          </div>
          {sights?.map((s) => (
            <div className="alert" key={s.id}>
              <strong>{s.address}</strong>
              <div>
                {fmtDate(s.seenAt)} · {s.note}
              </div>
            </div>
          ))}
          <div className="card no-print" style={{ background: "#f7fafb" }}>
            <h3>إضافة إفادة</h3>
            <div className="formgrid">
              <Field label="الموقع">
                <input
                  value={sighting.address}
                  onChange={(e) =>
                    setSighting({ ...sighting, address: e.target.value })
                  }
                />
              </Field>
              <Field label="وقت المشاهدة">
                <input
                  type="datetime-local"
                  value={sighting.seenAt}
                  onChange={(e) =>
                    setSighting({ ...sighting, seenAt: e.target.value })
                  }
                />
              </Field>
              <Field label="ملاحظات">
                <input
                  value={sighting.note}
                  onChange={(e) =>
                    setSighting({ ...sighting, note: e.target.value })
                  }
                />
              </Field>
            </div>
            <button
              className="btn primary small"
              onClick={() =>
                createS.mutate(
                  {
                    id,
                    data: {
                      address: sighting.address,
                      seenAt: sighting.seenAt,
                      latitude: null,
                      longitude: null,
                      note: sighting.note || null,
                    },
                  },
                  {
                    onSuccess: () => {
                      setSighting({ ...sighting, address: "", note: "" });
                      refetchS();
                    },
                  },
                )
              }
              disabled={!sighting.address || createS.isPending}
            >
              تسجيل الإفادة
            </button>
          </div>
          <h3>الموقع</h3>
          <OSMMap
            lat={r.latitude}
            lon={r.longitude}
            address={`${r.address}، ${r.governorate}`}
          />
        </section>
        <aside>
          <MessagePanel
            id={id}
            readOnly={r.status === "CLOSED" || r.status === "REJECTED"}
          />
        </aside>
      </div>
    </div>
  );
}
const atharMarker = L.icon({
  iconUrl: markerIconUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
const yemenCenter: [number, number] = [15.3694, 44.191];
function MapPinOnClick({
  onChange,
}: {
  onChange: (lat: number, lon: number) => void;
}) {
  useMapEvents({
    click: (event) => onChange(event.latlng.lat, event.latlng.lng),
  });
  return null;
}
function LocationPicker({
  latitude,
  longitude,
  onChange,
}: {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lon: number) => void;
}) {
  const center: [number, number] =
    latitude !== null && longitude !== null
      ? [latitude, longitude]
      : yemenCenter;
  return (
    <div className="mapbox picker">
      <MapContainer
        key={`${center[0]}-${center[1]}`}
        center={center}
        zoom={latitude !== null && longitude !== null ? 13 : 6}
        scrollWheelZoom={false}
        style={{ height: 260, width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapPinOnClick onChange={onChange} />
        {latitude !== null && longitude !== null && (
          <Marker position={[latitude, longitude]} icon={atharMarker}>
            <Popup>موقع البلاغ</Popup>
          </Marker>
        )}
      </MapContainer>
      <div className="maplabel">
        <MapPin size={14} style={{ verticalAlign: "middle", marginLeft: 5 }} />{" "}
        اضغط على الخريطة لتحديد الموقع. إذا تعذر تحميل الخرائط، أدخل العنوان
        والإحداثيات يدوياً.
      </div>
    </div>
  );
}
function OSMMap({
  lat,
  lon,
  address,
}: {
  lat: number | null;
  lon: number | null;
  address: string;
}) {
  const center: [number, number] =
    lat !== null && lon !== null ? [lat, lon] : yemenCenter;
  return (
    <div className="mapbox">
      <MapContainer
        key={`${center[0]}-${center[1]}`}
        center={center}
        zoom={lat !== null && lon !== null ? 13 : 6}
        scrollWheelZoom={false}
        style={{ height: 300, width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {lat !== null && lon !== null && (
          <Marker position={[lat, lon]} icon={atharMarker}>
            <Popup>{address}</Popup>
          </Marker>
        )}
      </MapContainer>
      <div className="maplabel">
        <MapPin size={16} aria-hidden="true" />
        <span>
          {address}
          <span className="sub" style={{ display: "block" }}>
            {lat !== null && lon !== null ? (
              <span dir="ltr">
                {lat}, {lon}
              </span>
            ) : (
              "لا توجد إحداثيات؛ العنوان اليدوي محفوظ"
            )}
          </span>
        </span>
      </div>
    </div>
  );
}
function AuthorityMatches() {
  const { data, isLoading, error, refetch } = useListMatches({
    page: 1,
    pageSize: 50,
    status: "PENDING_REVIEW",
  });
  const recalc = useRecalculateMatches();
  const decide = useDecideMatch();
  const [notes, setNotes] = useState<Record<string, string>>({});
  return (
    <div className="page">
      <div className="sectionhead">
        <div>
          <div className="eyebrow">مراجعة بشرية</div>
          <h1 className="title">المطابقات المحتملة</h1>
          <p className="sub">
            الاقتراحات لا تُعتمد تلقائياً؛ راجع التفاصيل قبل اتخاذ القرار.
          </p>
        </div>
        <button
          className="btn teal"
          disabled={recalc.isPending}
          onClick={() =>
            recalc.mutate(undefined, { onSuccess: () => refetch() })
          }
        >
          <RefreshCw size={16} />{" "}
          {recalc.isPending ? "جارٍ التحليل" : "إعادة احتساب المطابقات"}
        </button>
      </div>
      {isLoading ? (
        <Busy />
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : data?.items?.length ? (
        <div className="grid">
          {data.items.map((m) => (
            <MatchCard
              key={m.id}
              m={m}
              note={notes[m.id] || ""}
              onNote={(v) => setNotes({ ...notes, [m.id]: v })}
              onDecision={(value) =>
                decide.mutate(
                  {
                    id: m.id,
                    data: {
                      status: value as any,
                      reviewNote: notes[m.id] || null,
                    },
                  },
                  { onSuccess: () => refetch() },
                )
              }
            />
          ))}
        </div>
      ) : (
        <Empty
          title="لا توجد مطابقات بانتظار المراجعة"
          body="يمكنك إعادة احتساب المطابقات عند وصول بلاغات جديدة."
        />
      )}
    </div>
  );
}
function MatchCard({
  m,
  note,
  onNote,
  onDecision,
}: {
  m: Match;
  note: string;
  onNote: (v: string) => void;
  onDecision: (v: string) => void;
}) {
  const side = (
    r: PublicReport,
    label: string,
    tagCls: string,
    href: string,
  ) => (
    <div className="matchside">
      <span className={`tag ${tagCls}`}>{label}</span>
      <div className="photo" style={{ marginTop: 10 }}>
        {r.photos?.[0]?.fileUrl ? (
          <img src={photoSrc(r.photos[0].fileUrl)} alt="صورة مرتبطة بالبلاغ" />
        ) : (
          <UserRound size={44} aria-hidden="true" />
        )}
      </div>
      <h3>
        {r.personName}{" "}
        <BadgeCheck size={16} className="seal" aria-hidden="true" />
      </h3>
      <div className="reportmeta">
        <span>
          <UserRound size={14} aria-hidden="true" />
          {r.age !== null ? `${r.age} عاماً` : "العمر غير محدد"}
        </span>
        <span>
          <MapPin size={14} aria-hidden="true" />
          {r.governorate}
        </span>
      </div>
      <p className="reportdesc">{r.address}</p>
      <Link
        className="detailslink"
        href={href}
        style={{ marginTop: 8, display: "inline-flex" }}
      >
        عرض البلاغ <ChevronLeft size={15} aria-hidden="true" />
      </Link>
    </div>
  );
  return (
    <div className="card matchcard">
      <div className="scorebanner">
        <div
          className="scorering"
          style={{ ["--score" as any]: m.score }}
          aria-label={`درجة التشابه ${m.score} بالمئة`}
        >
          <span>{m.score}%</span>
        </div>
        <div>
          <h3>
            {m.score}% تطابق — مؤشر استرشادي{" "}
            <span className="tag warning">غير ملزم</span>
          </h3>
          <p>
            خوارزمية ذكية مساعدة؛ التحقق البشري والقانوني إلزامي قبل الاعتماد.
          </p>
        </div>
        <span style={{ marginRight: "auto" }}>
          <Status value={m.status} />
        </span>
      </div>
      <div className="matchpair">
        {side(
          m.missingReport,
          `البلاغ الأصلي · #${m.missingReport.referenceCode}`,
          "warning",
          `/authority/reports/${m.missingReport.id}`,
        )}
        {side(
          m.foundReport,
          `إفادة العثور · #${m.foundReport.referenceCode}`,
          "info",
          `/authority/reports/${m.foundReport.id}`,
        )}
      </div>
      <div className="matchtiles">
        <div className="matchtile">
          <MapPin size={19} aria-hidden="true" />
          <small>المحافظة</small>
          <strong>
            {m.missingReport.governorate === m.foundReport.governorate
              ? "نفس المحافظة"
              : "محافظتان مختلفتان"}
          </strong>
        </div>
        <div className="matchtile">
          <Cake size={19} aria-hidden="true" />
          <small>العمر</small>
          <strong>
            {m.missingReport.age ?? "؟"} / {m.foundReport.age ?? "؟"} سنة
          </strong>
        </div>
        <div className="matchtile">
          <Users size={19} aria-hidden="true" />
          <small>الجنس</small>
          <strong>
            {m.missingReport.gender === m.foundReport.gender
              ? genderLabel(m.missingReport.gender)
              : "غير متطابق"}
          </strong>
        </div>
      </div>
      <div className="privacy" style={{ marginTop: 14 }}>
        <ShieldCheck size={18} aria-hidden="true" />
        <span>
          المطابقة التقديرية تُعرض للمساعدة الإنسانية السريعة، ويتطلب تأكيد
          الهوية إجراء تحقق رسمي من قبل الجهة المختصة.
        </span>
      </div>
      <div style={{ marginTop: 14 }}>
        <Field label="ملاحظة المراجعة">
          <textarea
            value={note}
            onChange={(e) => onNote(e.target.value)}
            placeholder="دوّن أساس قرارك قبل التأكيد أو الاستبعاد…"
            style={{ minHeight: 76 }}
          />
        </Field>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        <button
          className="btn primary"
          onClick={() => {
            if (confirm("تأكيد هذه المطابقة؟")) onDecision("CONFIRMED");
          }}
        >
          <CircleCheck size={18} aria-hidden="true" /> تأكيد المطابقة
        </button>
        <button
          className="btn"
          onClick={() => {
            if (confirm("استبعاد هذه المطابقة؟")) onDecision("DISMISSED");
          }}
        >
          <X size={17} aria-hidden="true" /> استبعاد الاحتمال
        </button>
      </div>
    </div>
  );
}
function AuthorityMap() {
  const { data, isLoading, error, refetch } = useListReports({
    page: 1,
    pageSize: 100,
  });
  const [selected, setSelected] = useState<Report | null>(null);
  const [kindFilter, setKindFilter] = useState("");
  const allPoints =
    data?.items?.filter((r) => r.latitude !== null && r.longitude !== null) ??
    [];
  const points = kindFilter
    ? allPoints.filter((r) => r.reportType === kindFilter)
    : allPoints;
  return (
    <div className="page">
      <div className="sectionhead">
        <div>
          <div className="eyebrow">توزيع جغرافي</div>
          <h1 className="title">خريطة البلاغات</h1>
          <p className="sub">
            يعرض المواقع المسجلة مع الإبقاء على العنوان النصي عند غياب
            الإحداثيات.
          </p>
        </div>
      </div>
      {isLoading ? (
        <Busy />
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : (
        <>
        <div className="chips" role="tablist" aria-label="تصفية الخريطة">
          {(
            [
              ["", "الكل", allPoints.length],
              [
                "MISSING",
                "مفقود",
                allPoints.filter((r) => r.reportType === "MISSING").length,
              ],
              [
                "FOUND_PERSON",
                "تم العثور",
                allPoints.filter((r) => r.reportType === "FOUND_PERSON")
                  .length,
              ],
            ] as [string, string, number][]
          ).map(([value, label, count]) => (
            <button
              key={label}
              role="tab"
              aria-selected={kindFilter === value}
              className={`chip ${kindFilter === value ? "active" : ""}`}
              onClick={() => {
                setKindFilter(value);
                setSelected(null);
              }}
            >
              {label}
              <span className="count">{count}</span>
            </button>
          ))}
        </div>
        <div className="split">
          <section className="card" style={{ padding: 14 }}>
            <OSMMap
              lat={(selected || points[0])?.latitude ?? null}
              lon={(selected || points[0])?.longitude ?? null}
              address={
                selected
                  ? `${selected.address}، ${selected.governorate}`
                  : points.length
                    ? `${points.length} موقع مسجل`
                    : "مواقع البلاغات"
              }
            />
            {points.length > 1 && (
              <div className="toolbar" style={{ marginTop: 12 }}>
                {points.slice(0, 12).map((r) => (
                  <button
                    className="btn small"
                    key={r.id}
                    onClick={() => setSelected(r)}
                  >
                    <MapPin size={14} />
                    {r.personName}
                  </button>
                ))}
              </div>
            )}
          </section>
          <section className="card">
            <h3>البلاغات ذات المواقع</h3>
            {points.length ? (
              points.map((r) => (
                <button
                  key={r.id}
                  className="btn"
                  style={{
                    width: "100%",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                  onClick={() => setSelected(r)}
                >
                  {r.personName} · {r.governorate}
                  <ChevronLeft size={14} />
                </button>
              ))
            ) : (
              <Empty
                title="لا توجد إحداثيات مسجلة"
                body="يمكن متابعة عناوين البلاغات النصية من قائمة البلاغات."
              />
            )}
            {selected && (
              <div className="alert">
                <strong>{selected.personName}</strong>
                <div>
                  {selected.address}، {selected.governorate}
                </div>
                <Link href={`/authority/reports/${selected.id}`}>
                  فتح البلاغ
                </Link>
              </div>
            )}
          </section>
        </div>
        </>
      )}
    </div>
  );
}
function AuthorityMessages() {
  const {
    data: reports,
    isLoading,
    error,
    refetch,
  } = useListReports({ page: 1, pageSize: 100 });
  const [id, setId] = useState("");
  const chosen = reports?.items?.find((r) => r.id === id);
  return (
    <div className="page">
      <div className="sectionhead">
        <div>
          <div className="eyebrow">تواصل آمن</div>
          <h1 className="title">رسائل البلاغات</h1>
          <p className="sub">اختر بلاغاً لمتابعة المراسلات مع المبلّغ.</p>
        </div>
      </div>
      {isLoading ? (
        <Busy />
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : (
        <div className="split">
          <section className="card">
            <Field label="اختر البلاغ">
              <select value={id} onChange={(e) => setId(e.target.value)}>
                <option value="">اختر بلاغاً</option>
                {reports?.items?.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.referenceCode} · {r.personName}
                  </option>
                ))}
              </select>
            </Field>
            {chosen && (
              <div className="alert">
                {chosen.governorate} · {chosen.contactName}
              </div>
            )}
          </section>
          {id ? (
            <MessagePanel
              id={id}
              readOnly={
                chosen?.status === "CLOSED" || chosen?.status === "REJECTED"
              }
            />
          ) : (
            <Empty
              title="اختر بلاغاً"
              body="ستظهر المحادثة المرتبطة بالبلاغ هنا."
              icon={MessageCircle}
            />
          )}
        </div>
      )}
    </div>
  );
}
function Notifications() {
  const { data, isLoading, error, refetch } = useListNotifications({
    page: 1,
    pageSize: 60,
  });
  const mark = useMarkNotificationRead();
  const all = useMarkAllNotificationsRead();
  const unread = data?.items?.filter((n) => !n.isRead).length ?? 0;
  return (
    <div className="page">
      <div className="sectionhead" style={{ marginTop: 4 }}>
        <div>
          <span className="eyebrow">
            <BellRing size={15} aria-hidden="true" /> آخر المستجدات
            {unread > 0 ? ` · ${unread} جديدة` : ""}
          </span>
          <h1 className="title">الإشعارات</h1>
          <p className="sub">تحديثات حالة البلاغات والرسائل المهمة.</p>
        </div>
        <button
          className="btn small"
          onClick={() => all.mutate(undefined, { onSuccess: () => refetch() })}
          disabled={all.isPending || unread === 0}
        >
          <Check size={16} aria-hidden="true" /> تحديد الكل كمقروء
        </button>
      </div>
      {isLoading ? (
        <Busy />
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : data?.items?.length ? (
        <div className="notiflist">
          {data.items.map((n) => (
            <article
              className={`card notifcard ${n.isRead ? "" : "unread"}`}
              key={n.id}
            >
              <span className="featureicon">
                <Bell size={21} aria-hidden="true" />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3>
                  {n.title}
                  {!n.isRead && <span className="tag">جديد</span>}
                </h3>
                <p>{n.body}</p>
                <div className="notifmeta">
                  <span className="when">
                    <Clock3 size={14} aria-hidden="true" />
                    {timeAgo(n.createdAt)} · {fmtDate(n.createdAt)}
                  </span>
                  <span style={{ display: "inline-flex", gap: 12, alignItems: "center" }}>
                    {!n.isRead && (
                      <button
                        className="detailslink"
                        style={{ border: 0, background: "none", padding: 0 }}
                        onClick={() =>
                          mark.mutate({ id: n.id }, { onSuccess: () => refetch() })
                        }
                      >
                        تحديد كمقروء
                      </button>
                    )}
                    {n.linkPath && (
                      <Link className="detailslink" href={n.linkPath}>
                        فتح التحديث <ChevronLeft size={15} aria-hidden="true" />
                      </Link>
                    )}
                  </span>
                </div>
              </div>
              {!n.isRead && <span className="unreaddot" aria-label="غير مقروء" />}
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title="أنت على اطلاع"
          body="لا توجد إشعارات جديدة. ستظهر تحديثات بلاغاتك هنا فور وصولها."
          icon={Bell}
        />
      )}
    </div>
  );
}
function Profile() {
  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useGetCurrentUser({ query: { retry: false } });
  const profile = useUpdateProfile();
  const pass = useChangePassword();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [ok, setOk] = useState("");
  useEffect(() => {
    if (user) {
      setName(user.fullName);
      setEmail(user.email || "");
    }
  }, [user]);
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (error || !user)
    return (
      <div className="page">
        <Failure retry={() => refetch()} />
      </div>
    );
  return (
    <div className="page">
      <div className="sectionhead">
        <div>
          <div className="eyebrow">إعدادات الحساب</div>
          <h1 className="title">الملف الشخصي</h1>
          <p className="sub">تحديث معلومات الحساب وكلمة المرور.</p>
        </div>
      </div>
      {ok && <div className="alert success">{ok}</div>}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="identity">
          <span
            className="authavatar"
            style={{ width: 76, height: 76, margin: 0, fontSize: 28, fontWeight: 700 }}
          >
            {user.fullName.trim().charAt(0)}
          </span>
          <div>
            <div className="badgerow">
              <span className="tag gold">
                <ShieldCheck size={14} aria-hidden="true" />
                {user.role === "REPORTER"
                  ? "حساب مبلّغ"
                  : user.role === "AUTHORITY"
                    ? "جهة مختصة"
                    : "مدير النظام"}
              </span>
            </div>
            <h1 style={{ fontSize: 22 }}>{user.fullName}</h1>
            <p className="sub" style={{ margin: 0 }} dir="ltr">
              {user.phone}
            </p>
          </div>
        </div>
      </div>
      <div className="split">
        <section className="card">
          <h2>معلومات الحساب</h2>
          <Field label="الاسم الكامل">
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="رقم الهاتف">
            <input dir="ltr" value={user.phone} disabled />
          </Field>
          <Field label="البريد الإلكتروني">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="نوع الحساب">
            <input
              value={
                user.role === "REPORTER"
                  ? "مبلّغ"
                  : user.role === "AUTHORITY"
                    ? "جهة مختصة"
                    : "مدير النظام"
              }
              disabled
            />
          </Field>
          <button
            className="btn primary"
            disabled={profile.isPending}
            onClick={() =>
              profile.mutate(
                { data: { fullName: name, email: email || null } },
                {
                  onSuccess: () => {
                    setOk("تم تحديث الملف الشخصي.");
                    refetch();
                  },
                },
              )
            }
          >
            حفظ التغييرات
          </button>
        </section>
        <section className="card">
          <h2>
            <KeyRound
              size={19}
              style={{ verticalAlign: "middle", marginLeft: 8 }}
            />{" "}
            تغيير كلمة المرور
          </h2>
          <Field label="كلمة المرور الحالية">
            <input
              type="password"
              value={pw.currentPassword}
              onChange={(e) =>
                setPw({ ...pw, currentPassword: e.target.value })
              }
            />
          </Field>
          <Field label="كلمة المرور الجديدة" hint="ثمانية أحرف على الأقل">
            <input
              type="password"
              minLength={8}
              value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
            />
          </Field>
          <button
            className="btn"
            disabled={pass.isPending || pw.newPassword.length < 8}
            onClick={() =>
              pass.mutate(
                { data: pw },
                {
                  onSuccess: () => {
                    setPw({ currentPassword: "", newPassword: "" });
                    setOk("تم تغيير كلمة المرور بأمان.");
                  },
                },
              )
            }
          >
            تحديث كلمة المرور
          </button>
          <div className="privacy" style={{ marginTop: 18 }}>
            لا تشارك كلمة المرور أو رمز الدخول مع أي شخص.
          </div>
        </section>
      </div>
    </div>
  );
}
function AdminHome() {
  const { data: d, isLoading, error, refetch } = useGetAdminDashboard();
  const { data: reports } = useListReports({ page: 1, pageSize: 6 });
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (error)
    return (
      <div className="page">
        <Failure retry={() => refetch()} />
      </div>
    );
  return (
    <div className="page">
      <div className="sectionhead">
        <div>
          <div className="eyebrow">إدارة المنصة</div>
          <h1 className="title">لوحة الإدارة</h1>
          <p className="sub">إدارة حسابات المستخدمين ومتابعة نشاط المنصة.</p>
        </div>
        <Link className="btn primary" href="/admin/users">
          <Users size={17} /> إدارة المستخدمين
        </Link>
      </div>
      <div className="stats">
        {[
          [
            "إجمالي المستخدمين",
            (d?.usersByRole?.REPORTER || 0) +
              (d?.usersByRole?.AUTHORITY || 0) +
              (d?.usersByRole?.ADMIN || 0),
          ],
          ["مبلّغون", d?.usersByRole?.REPORTER],
          ["جهات مختصة", d?.usersByRole?.AUTHORITY],
          ["البلاغات", d?.totalReports],
        ].map(([a, b]) => (
          <div className="stat" key={a}>
            <label>{a}</label>
            <strong>{b ?? "—"}</strong>
          </div>
        ))}
      </div>
      <div className="grid">
        <div className="card" style={{ gridColumn: "span 4" }}>
          <h3>حسابات نشطة</h3>
          <strong className="title">{d?.activeUsers ?? 0}</strong>
        </div>
        <div className="card" style={{ gridColumn: "span 4" }}>
          <h3>حسابات موقوفة</h3>
          <strong className="title">{d?.disabledUsers ?? 0}</strong>
        </div>
        <div className="card" style={{ gridColumn: "span 4" }}>
          <h3>سياسة الصلاحيات</h3>
          <p className="sub">عرض توضيحي للأدوار وحدود الوصول.</p>
          <Link href="/admin/permissions" className="btn small">
            عرض المصفوفة <ChevronLeft size={14} />
          </Link>
        </div>
        <div className="card" style={{ gridColumn: "span 12" }}>
          <div className="sectionhead" style={{ margin: "0 0 12px" }}>
            <h3>ملخص البلاغات الحديثة</h3>
          </div>
          {reports?.items?.length ? (
            <div className="tablewrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>المرجع</th>
                    <th>الشخص</th>
                    <th>المحافظة</th>
                    <th>الحالة</th>
                    <th>الملخص</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.items.map((report) => (
                    <tr key={report.id}>
                      <td>{report.referenceCode}</td>
                      <td>{report.personName}</td>
                      <td>{report.governorate}</td>
                      <td>
                        <Status value={report.status} />
                      </td>
                      <td>
                        <Link
                          className="btn small"
                          href={`/admin/reports/${report.id}`}
                        >
                          عرض للطباعة
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="لا توجد بلاغات" body="سيظهر ملخص البلاغ عند تسجيله." />
          )}
        </div>
        <div className="card" style={{ gridColumn: "span 12" }}>
          <h3>آخر النشاطات</h3>
          {d?.recentActivity?.length ? (
            <div className="timeline">
              {d.recentActivity.map((a) => (
                <div key={a.id} className="timelineitem">
                  <strong>{a.summary}</strong>
                  <small>
                    {a.actorName} · {fmtDate(a.createdAt)}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p className="sub">لا توجد نشاطات حديثة.</p>
          )}
        </div>
      </div>
    </div>
  );
}
function AdminReportSummary() {
  const { id = "" } = useParams();
  const { data: report, isLoading, error, refetch } = useGetReport(id, {
    query: { queryKey: ["/api/reports", id], enabled: !!id },
  });
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (error || !report)
    return (
      <div className="page">
        <Failure retry={() => refetch()} />
      </div>
    );
  return (
    <div className="page">
      <div className="toolbar no-print">
        <Link className="btn small" href="/admin">
          العودة للوحة الإدارة
        </Link>
        <button className="btn" onClick={() => window.print()}>
          <Printer size={16} /> طباعة الملخص
        </button>
      </div>
      <div className="sectionhead">
        <div>
          <div className="eyebrow">
            {report.referenceCode} ·{" "}
            {report.reportType === "MISSING" ? "مفقود" : "شخص عُثر عليه"}
          </div>
          <h1 className="title">{report.personName}</h1>
        </div>
        <Status value={report.status} />
      </div>
      <section className="card">
        <h2>ملخص البلاغ</h2>
        <div className="formgrid">
          {[
            ["العمر", report.age === null ? "غير محدد" : `${report.age} سنة`],
            ["الجنس", genderLabel(report.gender)],
            ["المحافظة", report.governorate],
            ["العنوان", report.address],
            ["تاريخ الواقعة", fmtDate(report.incidentDate)],
            ["اسم المبلّغ", report.contactName],
            ["هاتف التواصل", report.contactPhone],
            ["رقم بديل", report.secondaryPhone || "غير محدد"],
            ["الملابس", report.clothing || "غير مذكور"],
            ["علامات مميزة", report.distinguishingMarks || "غير مذكور"],
            ["الحالة الصحية", report.healthCondition || "غير مذكور"],
          ].map(([label, value]) => (
            <Info key={String(label)} label={String(label)} value={String(value)} />
          ))}
        </div>
        {report.photos?.length ? (
          <img
            className="detailphoto"
            src={`/api/storage${report.photos.find((photo) => photo.isPrimary)?.fileUrl ?? report.photos[0].fileUrl}`}
            alt={`صورة البلاغ ${report.referenceCode}`}
          />
        ) : null}
        <h3 style={{ marginTop: 20 }}>الموقع</h3>
        <OSMMap
          lat={report.latitude}
          lon={report.longitude}
          address={report.address}
        />
      </section>
    </div>
  );
}
function AdminUsers() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    role: "AUTHORITY" as "AUTHORITY" | "ADMIN",
  });
  const params = useMemo(
    () => ({
      ...(search ? { search } : {}),
      ...(role ? { role: role as any } : {}),
    }),
    [search, role],
  );
  const { data, isLoading, error, refetch } = useListUsers(params);
  const create = useCreateUser();
  const status = useSetUserStatus();
  const archive = useArchiveUser();
  return (
    <div className="page">
      <div className="sectionhead">
        <div>
          <div className="eyebrow">إدارة الحسابات</div>
          <h1 className="title">المستخدمون</h1>
        </div>
        <button className="btn primary" onClick={() => setCreateOpen(true)}>
          <Plus size={16} /> إنشاء حساب جهة
        </button>
      </div>
      <div className="card toolbar">
        <input
          className="searchbox"
          placeholder="بحث بالاسم أو الهاتف"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="searchbox"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="">كل الأدوار</option>
          <option value="REPORTER">مبلّغ</option>
          <option value="AUTHORITY">جهة مختصة</option>
          <option value="ADMIN">مدير</option>
        </select>
      </div>
      {isLoading ? (
        <Busy />
      ) : error ? (
        <Failure retry={() => refetch()} />
      ) : data?.items?.length ? (
        <div className="card tablewrap" style={{ marginTop: 15 }}>
          <table className="table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>الهاتف</th>
                <th>الدور</th>
                <th>الحالة</th>
                <th>انضم في</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((u) => (
                <tr key={u.id}>
                  <td>
                    <Link href={`/admin/users/${u.id}`}>{u.fullName}</Link>
                  </td>
                  <td dir="ltr">{u.phone}</td>
                  <td>
                    {u.role === "REPORTER"
                      ? "مبلّغ"
                      : u.role === "AUTHORITY"
                        ? "جهة مختصة"
                        : "مدير"}
                  </td>
                  <td>
                    <span
                      className={`tag ${u.isActive ? "success" : "danger"}`}
                    >
                      {u.isActive ? "نشط" : "موقوف"}
                      {u.isArchived ? " · مؤرشف" : ""}
                    </span>
                  </td>
                  <td>{fmtDate(u.createdAt)}</td>
                  <td>
                    <div className="toolbar">
                      <Link className="btn small" href={`/admin/users/${u.id}`}>
                        إدارة
                      </Link>
                      <button
                        className="btn small"
                        onClick={() => {
                          if (
                            confirm(
                              u.isActive
                                ? "إيقاف هذا الحساب؟"
                                : "إعادة تفعيل الحساب؟",
                            )
                          )
                            status.mutate(
                              { id: u.id, data: { isActive: !u.isActive } },
                              { onSuccess: () => refetch() },
                            );
                        }}
                      >
                        {u.isActive ? "إيقاف" : "تفعيل"}
                      </button>
                      <button
                        className="btn danger small"
                        onClick={() => {
                          if (confirm("أرشفة الحساب؟"))
                            archive.mutate(
                              { id: u.id },
                              { onSuccess: () => refetch() },
                            );
                        }}
                      >
                        <Archive size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title="لا يوجد مستخدمون مطابقون" />
      )}
      {createOpen && (
        <div className="modalback" onClick={() => setCreateOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modalhead">
              <h2>إنشاء حساب إداري</h2>
              <button className="iconbtn" onClick={() => setCreateOpen(false)}>
                <X />
              </button>
            </div>
            <p className="sub">إنشاء حساب لجهة مختصة أو مدير منصة.</p>
            <Field label="الاسم الكامل">
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </Field>
            <Field label="رقم الهاتف اليمني">
              <input
                dir="ltr"
                value={form.phone}
                placeholder="+9677XXXXXXXX"
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <Field label="البريد الإلكتروني">
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="كلمة مرور مؤقتة">
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </Field>
            <Field label="الدور">
              <select
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as any })
                }
              >
                <option value="AUTHORITY">جهة مختصة</option>
                <option value="ADMIN">مدير</option>
              </select>
            </Field>
            <button
              className="btn primary"
              disabled={create.isPending}
              onClick={() => {
                if (!phoneValid(form.phone)) {
                  alert("رقم الهاتف اليمني غير صحيح");
                  return;
                }
                create.mutate(
                  { data: { ...form, email: form.email || null } },
                  {
                    onSuccess: () => {
                      setCreateOpen(false);
                      refetch();
                    },
                  },
                );
              }}
            >
              {create.isPending ? "جارٍ الإنشاء" : "إنشاء الحساب"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
function AdminUserDetail() {
  const { id = "" } = useParams();
  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useGetUser(id, {
    query: { queryKey: getGetUserQueryKey(id), enabled: !!id },
  });
  const update = useUpdateUser();
  const status = useSetUserStatus();
  const archive = useArchiveUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("REPORTER");
  useEffect(() => {
    if (user) {
      setName(user.fullName);
      setEmail(user.email || "");
      setRole(user.role);
    }
  }, [user]);
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (error || !user)
    return (
      <div className="page">
        <Failure retry={() => refetch()} />
      </div>
    );
  return (
    <div className="page">
      <Link href="/admin/users" className="btn small">
        عودة للمستخدمين
      </Link>
      <div className="sectionhead">
        <div>
          <div className="eyebrow">إدارة حساب</div>
          <h1 className="title">{user.fullName}</h1>
          <p className="sub" dir="ltr">
            {user.phone}
          </p>
        </div>
        <span className={`tag ${user.isActive ? "success" : "danger"}`}>
          {user.isActive ? "نشط" : "موقوف"}
        </span>
      </div>
      <div className="card" style={{ maxWidth: 700 }}>
        <Field label="الاسم">
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="البريد الإلكتروني">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="الدور">
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="REPORTER">مبلّغ</option>
            <option value="AUTHORITY">جهة مختصة</option>
            <option value="ADMIN">مدير</option>
          </select>
        </Field>
        <div className="toolbar">
          <button
            className="btn primary"
            disabled={update.isPending}
            onClick={() => {
              if (
                role !== user.role &&
                !confirm("تأكيد تغيير دور هذا المستخدم؟")
              ) {
                return;
              }
              update.mutate(
                {
                  id,
                  data: {
                    fullName: name,
                    email: email || null,
                    role: role as any,
                  },
                },
                { onSuccess: () => refetch() },
              );
            }}
          >
            حفظ التغييرات
          </button>
          <button
            className="btn"
            onClick={() => {
              if (confirm(user.isActive ? "إيقاف الحساب؟" : "تفعيل الحساب؟"))
                status.mutate(
                  { id, data: { isActive: !user.isActive } },
                  { onSuccess: () => refetch() },
                );
            }}
          >
            {user.isActive ? "إيقاف الحساب" : "تفعيل الحساب"}
          </button>
          <button
            className="btn danger"
            onClick={() => {
              if (confirm("أرشفة الحساب؟ هذا الإجراء حساس."))
                archive.mutate({ id }, { onSuccess: () => refetch() });
            }}
          >
            أرشفة الحساب
          </button>
        </div>
        <div className="alert">
          الدور يحدد الوصول إلى بيانات النظام. لا تمنح صلاحية إدارية إلا
          للمخولين.
        </div>
      </div>
    </div>
  );
}
function PermissionMatrix() {
  const rows = [
    ["استعراض البلاغات المعتمدة", "نعم", "نعم", "نعم"],
    ["تقديم بلاغ ومتابعته", "نعم", "—", "—"],
    ["عرض بيانات التواصل السرية", "بياناته فقط", "حسب التكليف", "إدارة النظام"],
    ["مراجعة البلاغات وتغيير حالتها", "—", "نعم", "إشراف"],
    ["إضافة إفادة ميدانية ورسائل", "بلاغاته", "نعم", "إشراف"],
    ["إدارة حسابات المستخدمين", "—", "—", "نعم"],
    ["تعديل أدوار النظام", "—", "—", "نعم"],
  ];
  return (
    <div className="page">
      <div className="eyebrow">سياسة وصول</div>
      <h1 className="title">مصفوفة الصلاحيات</h1>
      <p className="sub">
        توضيح للأدوار المتاحة في النظام. هذه الصفحة مرجعية فقط ولا تغيّر
        الصلاحيات.
      </p>
      <div className="alert">
        <ShieldCheck
          size={16}
          style={{ verticalAlign: "middle", marginLeft: 7 }}
        />{" "}
        تُطبق الصلاحيات الفعلية من الخادم بناءً على دور الحساب وحالة المستخدم.
      </div>
      <div className="card tablewrap" style={{ marginTop: 18 }}>
        <table className="table">
          <thead>
            <tr>
              <th>الإجراء</th>
              <th>مبلّغ</th>
              <th>جهة مختصة</th>
              <th>مدير</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([a, b, c, d]) => (
              <tr key={a}>
                <td>{a}</td>
                <td>{b}</td>
                <td>{c}</td>
                <td>{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid" style={{ marginTop: 18 }}>
        {[
          ["مبلّغ", "يسجل بلاغاته الخاصة ويتابعها ويتواصل بشأنها فقط."],
          [
            "جهة مختصة",
            "تراجع البلاغات وتدير الإفادات والمطابقات وفق الاختصاص.",
          ],
          [
            "مدير",
            "يدير حسابات المنصة وأدوارها، مع بقاء مراجعة الحالات للجهات المختصة.",
          ],
        ].map(([a, b]) => (
          <div className="card feature" key={a}>
            <div className="featureicon">
              <Shield />
            </div>
            <div>
              <h3>{a}</h3>
              <p>{b}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function RoleGate({
  role,
  children,
}: {
  role: "AUTHORITY" | "ADMIN";
  children: ReactNode;
}) {
  const { data: user, isLoading } = useGetCurrentUser({
    query: { retry: false },
  });
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (!user)
    return (
      <div className="page">
        <div className="card empty">
          <LockKeyhole size={36} />
          <h2>يلزم تسجيل الدخول</h2>
          <Link className="btn primary" href="/login">
            تسجيل الدخول
          </Link>
        </div>
      </div>
    );
  if (user.role !== role)
    return (
      <div className="page">
        <div className="card empty">
          <Shield size={36} />
          <h2>هذه الصفحة غير متاحة لهذا الحساب</h2>
          <Link className="btn" href="/">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  return <>{children}</>;
}
function ReporterGate({
  children,
  reporterOnly = false,
}: {
  children: ReactNode;
  reporterOnly?: boolean;
}) {
  const { data: user, isLoading } = useGetCurrentUser({
    query: { retry: false },
  });
  if (isLoading)
    return (
      <div className="page">
        <Busy />
      </div>
    );
  if (!user)
    return (
      <div className="page">
        <div className="authwrap">
          <div className="card empty">
            <LockKeyhole size={36} />
            <h2>سجّل الدخول لتقديم بلاغ</h2>
            <p>أنشئ حساباً آمناً أو سجّل الدخول لمتابعة البلاغ.</p>
            <Link className="btn primary" href="/login">
              تسجيل الدخول
            </Link>
            <Link className="btn" href="/register">
              إنشاء حساب مبلّغ
            </Link>
          </div>
        </div>
      </div>
    );
  const allowed = reporterOnly
    ? user.role === "REPORTER"
    : user.role === "REPORTER" || user.role === "AUTHORITY";
  if (!allowed)
    return (
      <div className="page">
        <div className="card empty">
          <Shield size={36} />
          <h2>تقديم البلاغ متاح لحسابات المبلّغين</h2>
        </div>
      </div>
    );
  return <>{children}</>;
}
function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}
function AppRouter() {
  return (
    <Shell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={PublicHome} />
          <Route path="/reports" component={PublicReports} />
          <Route path="/reports/:id" component={PublicDetail} />
          <Route path="/login">
            <Auth />
          </Route>
          <Route path="/register">
            <Auth register />
          </Route>
          <Route path="/report/new">
            <ReporterGate>
              <ReportCreate />
            </ReporterGate>
          </Route>
          <Route path="/my-reports">
            <ReporterGate reporterOnly>
              <MyReports />
            </ReporterGate>
          </Route>
          <Route path="/my-reports/:id">
            <ReporterGate reporterOnly>
              <MyReportDetail />
            </ReporterGate>
          </Route>
          <Route path="/profile">
            <Profile />
          </Route>
          <Route path="/notifications">
            <Notifications />
          </Route>
          <Route path="/authority">
            <RoleGate role="AUTHORITY">
              <AuthorityHome />
            </RoleGate>
          </Route>
          <Route path="/authority/reports">
            <RoleGate role="AUTHORITY">
              <AuthorityReports />
            </RoleGate>
          </Route>
          <Route path="/authority/reports/:id">
            <RoleGate role="AUTHORITY">
              <AuthorityReportDetail />
            </RoleGate>
          </Route>
          <Route path="/authority/matches">
            <RoleGate role="AUTHORITY">
              <AuthorityMatches />
            </RoleGate>
          </Route>
          <Route path="/authority/map">
            <RoleGate role="AUTHORITY">
              <AuthorityMap />
            </RoleGate>
          </Route>
          <Route path="/authority/messages">
            <RoleGate role="AUTHORITY">
              <AuthorityMessages />
            </RoleGate>
          </Route>
          <Route path="/admin">
            <RoleGate role="ADMIN">
              <AdminHome />
            </RoleGate>
          </Route>
          <Route path="/admin/users">
            <RoleGate role="ADMIN">
              <AdminUsers />
            </RoleGate>
          </Route>
          <Route path="/admin/users/:id">
            <RoleGate role="ADMIN">
              <AdminUserDetail />
            </RoleGate>
          </Route>
          <Route path="/admin/permissions">
            <RoleGate role="ADMIN">
              <PermissionMatrix />
            </RoleGate>
          </Route>
          <Route>
            <div className="page notfound">
              <h1>الصفحة غير موجودة</h1>
              <p className="sub">
                تحقق من الرابط أو انتقل إلى الصفحة الرئيسية.
              </p>
              <Link className="btn primary" href="/">
                العودة للرئيسية
              </Link>
            </div>
          </Route>
        </Switch>
      </RoutedErrorBoundary>
    </Shell>
  );
}
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppRouter />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
export default App;
