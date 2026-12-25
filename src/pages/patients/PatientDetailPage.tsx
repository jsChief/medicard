import { useState, useEffect, useRef, type ChangeEvent } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
  User, Heart, Pill, AlertTriangle, Phone, Shield, FileText, Calendar, MapPin, Mail, Edit, ArrowLeft, Printer, Download, Share2, Clock, Stethoscope, Building2, Shield as ShieldIcon, AlertCircle, CheckCircle2, XCircle, Info, ExternalLink, Menu, X, Upload, Trash2, Loader2, ChevronDown, Check, Archive as ArchiveIcon, RotateCcw, History, Beaker, Activity,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/Avatar"
import { Select } from "@/components/ui/Select"
import { Input } from "@/components/ui/Input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog"
import { EmptyState } from "@/components/ui/EmptyState"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { cn, formatDate } from "@/lib/utils"
import { buildCsv, downloadCsv } from "@/lib/csv"
import { getPatient, updatePatient, archivePatient, restoreArchivedPatient, assertPatientExportAllowed, logPatientExport, type Patient as FirestorePatient } from "@/lib/database"
import { useAuth } from "@/context/AuthContext"
import { toast } from "sonner"
import { describeError } from "@/lib/errors"
import { canArchivePatients, canChangePatientStatus, canViewPatientHistory } from "@/lib/permissions"
import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  deletePatientDocument,
  formatFileSize,
  getPatientDocumentDownloadUrl,
  isAllowedDocumentType,
  queryPatientDocuments,
  uploadPatientDocument,
  type PatientDocument,
  type PatientDocumentCategory,
} from "@/lib/patientDocuments"
import {
  getVisitConsultations,
  getVisitLabOrders,
  getVisitPrescriptions,
  getVisitVitals,
  queryVisits,
  type Consultation,
  type LabOrder,
  type Prescription,
  type VitalReading,
  type VisitWithPatient,
} from "@/lib/visits"

interface Patient {
  id: string
  mrn: string
  name: string
  hospitalId: string
  dob: string
  age: number
  gender: "M" | "F" | "O"
  phone: string
  email: string
  address: string
  city: string
  state: string
  postalCode: string
  country: string
  bloodType: string
  maritalStatus: string
  occupation: string
  nationality: string
  department: string
  attendingPhysician: string
  status: "active" | "discharged" | "transferred" | "critical" | "pending"
  archivedAt: string
  dischargeReason: string
  admissionDate: string
  lastVisit: string
  createdAt: string
  conditions: string[]
  medications: string[]
  allergies: string[]
  surgeries: string[]
  familyHistory: string[]
  immunizations: string[]
  notes: string
  emergencyContacts: Array<{
    name: string
    relationship: string
    phone: string
    email: string
    address: string
    isPrimary: boolean
  }>
  insurance: {
    provider: string
    policyNumber: string
    groupNumber: string
    memberId: string
    planType: string
    effectiveDate: string
    expiryDate: string
    copayAmount: string
    deductibleAmount: string
    coverageNotes: string
    secondaryInsurance: boolean
    secondaryProvider: string
    secondaryPolicyNumber: string
  }
}

function mapFirestorePatient(fp: FirestorePatient): Patient {
  const now = new Date()
  const dob = fp.dob instanceof Date ? fp.dob : new Date(fp.dob)
  const age = now.getFullYear() - dob.getFullYear() - (now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate()) ? 1 : 0)

  const formatDateStr = (date: Date | undefined): string => {
    if (!date) return ""
    const d = date instanceof Date ? date : new Date(date)
    return d.toISOString().split("T")[0]
  }

  return {
    id: fp.id,
    mrn: fp.mrn,
    name: `${fp.firstName} ${fp.lastName}`.trim(),
    hospitalId: fp.hospitalId,
    dob: formatDateStr(fp.dob),
    age,
    gender: fp.gender,
    phone: fp.phone,
    email: fp.email || "",
    address: fp.address,
    city: fp.city,
    state: fp.state,
    postalCode: fp.postalCode,
    country: fp.country,
    bloodType: fp.bloodType,
    maritalStatus: fp.maritalStatus,
    occupation: fp.occupation || "",
    nationality: fp.nationality || "Filipino",
    department: fp.department,
    attendingPhysician: fp.attendingPhysician,
    status: fp.status,
    archivedAt: fp.archivedAt ? formatDateStr(fp.archivedAt) : "",
    dischargeReason: fp.dischargeReason ?? "",
    admissionDate: formatDateStr(fp.admissionDate),
    lastVisit: formatDateStr(fp.lastVisit),
    createdAt: formatDateStr(fp.createdAt),
    conditions: fp.conditions || [],
    medications: fp.medications || [],
    allergies: fp.allergies || [],
    surgeries: fp.surgeries || [],
    familyHistory: fp.familyHistory || [],
    immunizations: fp.immunizations || [],
    notes: fp.notes || "",
    emergencyContacts: (fp.emergencyContacts || []).map(ec => ({
      name: ec.name,
      relationship: ec.relationship,
      phone: ec.phone,
      email: ec.email || "",
      address: ec.address || "",
      isPrimary: ec.isPrimary,
    })),
    insurance: {
      provider: fp.insurance?.provider || "",
      policyNumber: fp.insurance?.policyNumber || "",
      groupNumber: fp.insurance?.groupNumber || "",
      memberId: fp.insurance?.memberId || "",
      planType: fp.insurance?.planType || "",
      effectiveDate: formatDateStr(fp.insurance?.effectiveDate),
      expiryDate: formatDateStr(fp.insurance?.expiryDate),
      copayAmount: fp.insurance?.copayAmount || "",
      deductibleAmount: fp.insurance?.deductibleAmount || "",
      coverageNotes: fp.insurance?.coverageNotes || "",
      secondaryInsurance: fp.insurance?.secondaryInsurance || false,
      secondaryProvider: fp.insurance?.secondaryProvider || "",
      secondaryPolicyNumber: fp.insurance?.secondaryPolicyNumber || "",
    },
  }
}

function getStatusConfig(status: Patient["status"]) {
  switch (status) {
    case "active": return { label: "Active", variant: "success" as const, icon: CheckCircle2, color: "text-success" }
    case "discharged": return { label: "Discharged", variant: "secondary" as const, icon: XCircle, color: "text-text-muted" }
    case "transferred": return { label: "Transferred", variant: "warning" as const, icon: Info, color: "text-amber-700" }
    case "critical": return { label: "Critical", variant: "danger" as const, icon: AlertCircle, color: "text-danger" }
    case "pending": return { label: "Pending", variant: "primary" as const, icon: Info, color: "text-primary" }
  }
}

// Order matters: it drives the order of the dropdown options.
const patientStatuses: Patient["status"][] = ["pending", "active", "critical", "transferred", "discharged"]

function getGenderLabel(gender: string) {
  switch (gender) {
    case "M": return "Male"
    case "F": return "Female"
    case "O": return "Other"
    default: return gender
  }
}

function StatusBadge({ status, className }: { status: Patient["status"]; className?: string }) {
  const config = getStatusConfig(status)
  const Icon = config.icon
  return (
    <Badge variant={config.variant} className={cn("gap-1.5 capitalize", className)}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  )
}

/**
 * Status badge that doubles as a dropdown, so staff can change a patient's
 * status in place without opening the full edit wizard.
 *
 * Uses Radix rather than a native <select> because the OS-rendered option list
 * ignores the app theme and renders white-on-white in dark mode.
 */
function StatusControl({
  status,
  onChange,
  disabled,
  className,
}: {
  status: Patient["status"]
  onChange: (status: Patient["status"]) => void
  disabled?: boolean
  className?: string
}) {
  const config = getStatusConfig(status)
  const Icon = config.icon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <button
          type="button"
          className={cn(
            "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-transparent px-3 py-1.5 text-sm font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            config.variant === "success" && "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300",
            config.variant === "secondary" && "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300",
            config.variant === "warning" && "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
            config.variant === "danger" && "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
            config.variant === "primary" && "bg-primary/10 text-primary dark:bg-primary/20 dark:text-teal-300",
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:brightness-98",
            className,
          )}
          aria-label="Change patient status"
        >
          {disabled ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Icon className="h-3.5 w-3.5" />}
          {config.label}
          {!disabled && <ChevronDown className="h-3.5 w-3.5 opacity-70" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-44">
        <DropdownMenuLabel>Change status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {patientStatuses.map((option) => {
          const optionConfig = getStatusConfig(option)
          const OptionIcon = optionConfig.icon
          return (
            <DropdownMenuItem
              key={option}
              onSelect={() => onChange(option)}
              className={cn("gap-2.5", option === status && "bg-accent text-accent-foreground")}
            >
              <OptionIcon className={cn("h-4 w-4", optionConfig.color)} />
              {optionConfig.label}
              {option === status && <Check className="ml-auto h-4 w-4" />}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Field({ label, value, icon, mono }: { label: string; value: string; icon?: React.ReactNode; mono?: boolean }) {
  const display = value?.trim() ? value : "Not recorded"
  const isEmpty = !value?.trim()
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-text-muted">{label}</p>
      <div className={cn("mt-1 flex min-w-0 items-start gap-2 text-sm", isEmpty ? "text-text-muted" : "text-text")}>
        {icon && <span className="mt-0.5 shrink-0 text-text-muted">{icon}</span>}
        <span className={cn("min-w-0 break-words", mono && "font-mono text-[13px]")}>{display}</span>
      </div>
    </div>
  )
}

function SectionBand({
  id,
  title,
  icon,
  count,
  children,
}: {
  id: string
  title: string
  icon: React.ReactNode
  count?: number
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-52 border-t border-border py-6 sm:py-7 first:border-t-0 print:scroll-mt-0 print:py-5" aria-labelledby={`${id}-title`}>
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/[0.07] text-primary">{icon}</span>
          <h2 id={`${id}-title`} tabIndex={-1} className="text-base font-semibold tracking-tight text-text focus:outline-none">{title}</h2>
          {typeof count === "number" && (
            <span className="text-xs tabular-nums text-text-muted">
              {count}
              <span className="sr-only"> {count === 1 ? "entry" : "entries"}</span>
            </span>
          )}
        </div>
        {children}
      </div>
    </section>
  )
}

const baseSections = [
  { id: "identity", label: "Identity", icon: User },
  { id: "medical", label: "Medical", icon: Heart },
  { id: "medications", label: "Medications", icon: Pill },
  { id: "allergies", label: "Allergies", icon: AlertTriangle },
  { id: "contacts", label: "Contacts", icon: Phone },
  { id: "insurance", label: "Insurance", icon: Shield },
  { id: "documents", label: "Documents", icon: FileText },
]

const documentCategoryOptions: { value: PatientDocumentCategory; label: string }[] = [
  { value: "admission", label: "Admission" },
  { value: "lab", label: "Lab Results" },
  { value: "imaging", label: "Imaging" },
  { value: "notes", label: "Clinical Notes" },
  { value: "consent", label: "Consent Form" },
  { value: "insurance", label: "Insurance" },
  { value: "discharge", label: "Discharge" },
  { value: "other", label: "Other" },
]

function getDocumentTypeLabel(document: PatientDocument): string {
  const extension = document.fileName.includes(".")
    ? document.fileName.split(".").pop()?.toUpperCase()
    : undefined
  if (extension) return extension
  if (document.mimeType.startsWith("image/")) return "IMAGE"
  return "FILE"
}

interface PatientHistoryBundle {
  visits: VisitWithPatient[]
  vitals: VitalReading[]
  labOrders: LabOrder[]
  prescriptions: Prescription[]
  consultations: Consultation[]
}

export function PatientDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const canChangeStatus = canChangePatientStatus(user?.role)
  const canArchive = canArchivePatients(user?.role)
  const canViewHistory = canViewPatientHistory(user?.role)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [patient, setPatient] = useState<Patient | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false)
  const [dischargeReason, setDischargeReason] = useState("")
  const [isArchiving, setIsArchiving] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)

  const [documents, setDocuments] = useState<PatientDocument[]>([])
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadCategory, setUploadCategory] = useState<PatientDocumentCategory>("other")
  const [deletingDocumentId, setDeletingDocumentId] = useState<string | null>(null)
  const [openingDocumentId, setOpeningDocumentId] = useState<string | null>(null)
  const [downloadingDocumentId, setDownloadingDocumentId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [latestVisitAt, setLatestVisitAt] = useState<Date | null>(null)

  const [history, setHistory] = useState<PatientHistoryBundle | null>(null)
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [historyError, setHistoryError] = useState<string | null>(null)

  const sections = canViewHistory ? [...baseSections, { id: "history", label: "History", icon: History }] : baseSections
  const sectionIds = sections.map((section) => section.id).join(",")
  const [activeSection, setActiveSection] = useState("identity")

  useEffect(() => {
    if (!id) return

    const fetchPatient = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const firestorePatient = await getPatient(id)
        if (firestorePatient) {
          setPatient(mapFirestorePatient(firestorePatient))
        } else {
          setError("Patient not found")
        }
      } catch (err) {
        console.error("Failed to fetch patient:", err)
        setError(describeError(err, "load patient"))
      } finally {
        setIsLoading(false)
      }
    }

    fetchPatient()
  }, [id])

  // patients.last_visit is stamped at record creation/import, not by the visit
  // flow, so on its own it can show a "visit" that never happened. Prefer the
  // newest non-cancelled encounter; the trigger in the 20260102001400 migration
  // keeps the stored column honest for exports and list sorting.
  useEffect(() => {
    if (!patient) return

    let cancelled = false

    const fetchLatestVisit = async () => {
      setLatestVisitAt(null)
      try {
        const visits = await queryVisits({
          patientId: patient.id,
          hospitalId: patient.hospitalId,
          limit: 5,
          orderBy: "recent",
        })
        if (cancelled) return
        const latest = visits.find((visit) => visit.status !== "cancelled")
        setLatestVisitAt(latest ? latest.checkedInAt : null)
      } catch (err) {
        // Non-blocking: the banner falls back to the stored date.
        console.error("Failed to load the patient's latest visit:", err)
      }
    }

    fetchLatestVisit()

    return () => {
      cancelled = true
    }
  }, [patient])

  useEffect(() => {
    if (!patient) return

    let cancelled = false

    const fetchDocuments = async () => {
      setIsLoadingDocuments(true)
      try {
        const result = await queryPatientDocuments(patient.hospitalId, patient.id)
        if (!cancelled) setDocuments(result)
      } catch (err) {
        console.error("Failed to fetch patient documents:", err)
        if (!cancelled) toast.error(describeError(err, "load documents"))
      } finally {
        if (!cancelled) setIsLoadingDocuments(false)
      }
    }

    fetchDocuments()

    return () => {
      cancelled = true
    }
  }, [patient])

  useEffect(() => {
    if (!patient || !canViewHistory) return

    let cancelled = false

    const fetchHistory = async () => {
      setIsLoadingHistory(true)
      setHistoryError(null)
      try {
        const visits = await queryVisits({ patientId: patient.id, hospitalId: patient.hospitalId, limit: 50, orderBy: "recent" })
        const visitDetails = await Promise.all(
          visits.map(async (visit) => {
            const [vitals, consultations, labOrders, prescriptions] = await Promise.all([
              getVisitVitals(visit.id),
              getVisitConsultations(visit.id),
              getVisitLabOrders(visit.id),
              getVisitPrescriptions(visit.id),
            ])
            return { vitals, consultations, labOrders, prescriptions }
          }),
        )

        if (cancelled) return

        setHistory({
          visits,
          vitals: visitDetails.flatMap((d) => d.vitals).sort((a, b) => b.recordedAt.getTime() - a.recordedAt.getTime()),
          consultations: visitDetails.flatMap((d) => d.consultations).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
          labOrders: visitDetails.flatMap((d) => d.labOrders).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
          prescriptions: visitDetails.flatMap((d) => d.prescriptions).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
        })
      } catch (err) {
        console.error("Failed to fetch patient history:", err)
        if (!cancelled) setHistoryError(describeError(err, "load patient history"))
      } finally {
        if (!cancelled) setIsLoadingHistory(false)
      }
    }

    fetchHistory()

    return () => {
      cancelled = true
    }
  }, [patient, canViewHistory])

  // Keep the sticky index honest: the band whose heading has just passed under
  // the header is the one marked current.
  useEffect(() => {
    if (isLoading || !patient) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveSection(visible[0].target.id)
      },
      { rootMargin: "-192px 0px -55% 0px", threshold: 0 },
    )

    sectionIds.split(",").forEach((sectionId) => {
      const node = document.getElementById(sectionId)
      if (node) observer.observe(node)
    })

    return () => observer.disconnect()
  }, [isLoading, patient, sectionIds])

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || !patient) return

    if (!isAllowedDocumentType(file)) {
      toast.error(`${file.name}: unsupported file type`)
      return
    }
    if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
      toast.error(`${file.name}: exceeds the ${formatFileSize(MAX_DOCUMENT_SIZE_BYTES)} limit`)
      return
    }

    setIsUploading(true)
    try {
      const uploaded = await uploadPatientDocument({
        hospitalId: patient.hospitalId,
        patientId: patient.id,
        file,
        category: uploadCategory,
        uploadedBy: user?.id || "",
        uploadedByName: user?.name || "Unknown user",
      })
      setDocuments((prev) => [uploaded, ...prev])
      toast.success(`Uploaded ${uploaded.name}`)
    } catch (err) {
      console.error("Failed to upload document:", err)
      toast.error(describeError(err, "upload document"))
    } finally {
      setIsUploading(false)
    }
  }

  const handleOpenDocument = async (document: PatientDocument) => {
    setOpeningDocumentId(document.id)
    try {
      const url = await getPatientDocumentDownloadUrl(document.storagePath)
      window.open(url, "_blank", "noopener,noreferrer")
    } catch (err) {
      console.error("Failed to open document:", err)
      toast.error(describeError(err, "open document"))
    } finally {
      setOpeningDocumentId(null)
    }
  }

  const handleDownloadDocument = async (document: PatientDocument) => {
    setDownloadingDocumentId(document.id)
    try {
      const url = await getPatientDocumentDownloadUrl(document.storagePath)
      // Pull the file through a blob so the browser honours `download`
      // instead of navigating away — the `download` attribute is ignored
      // for cross-origin URLs.
      const response = await fetch(url)
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
      const objectUrl = URL.createObjectURL(await response.blob())
      const link = window.document.createElement("a")
      link.href = objectUrl
      link.download = document.fileName
      window.document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(objectUrl)
    } catch (err) {
      toast.error(describeError(err, "download document"))
    } finally {
      setDownloadingDocumentId(null)
    }
  }

  const handleDeleteDocument = async (document: PatientDocument) => {
    if (!window.confirm(`Delete "${document.name}"? This cannot be undone.`)) return

    setDeletingDocumentId(document.id)
    try {
      await deletePatientDocument(document)
      setDocuments((prev) => prev.filter((d) => d.id !== document.id))
      toast.success(`Deleted ${document.name}`)
    } catch (err) {
      console.error("Failed to delete document:", err)
      toast.error(describeError(err, "delete document"))
    } finally {
      setDeletingDocumentId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-5 pb-10" aria-busy="true" aria-label="Loading patient record">
        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <div className="h-6 w-56 animate-pulse rounded bg-border/60" />
          <div className="mt-3 h-5 w-72 animate-pulse rounded bg-border/40" />
        </div>
        <div className="rounded-2xl border border-border bg-surface">
          <div className="border-b border-border px-5 py-6 sm:px-7">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="h-16 w-16 animate-pulse rounded-full bg-border/60 sm:h-20 sm:w-20" />
              <div className="space-y-3">
                <div className="h-7 w-48 animate-pulse rounded bg-border/60 sm:w-64" />
                <div className="h-4 w-40 animate-pulse rounded bg-border/50 sm:w-52" />
                <div className="h-4 w-56 animate-pulse rounded bg-border/40 sm:w-80" />
              </div>
            </div>
          </div>
          {[0, 1, 2].map((band) => (
            <div key={band} className="border-t border-border px-5 py-6 first:border-t-0 sm:px-7">
              <div className="h-4 w-32 animate-pulse rounded bg-border/50" />
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {[0, 1, 2].map((field) => (
                  <div key={field} className="space-y-2">
                    <div className="h-3 w-20 animate-pulse rounded bg-border/40" />
                    <div className="h-4 w-32 animate-pulse rounded bg-border/50" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error || !patient) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="max-w-sm text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h2 className="mb-2 text-xl font-semibold text-text">{error || "Patient not found"}</h2>
          <p className="mb-5 text-sm text-text-muted">The record may have been removed, or you may not have access to it.</p>
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go back
          </Button>
        </div>
      </div>
    )
  }

  const initials = patient.name.split(" ").filter(Boolean).map((part) => part[0]).join("")
  const patientUrl = `${window.location.origin}/patients/${patient.id}`
  const ageSex = [patient.age != null ? `${patient.age} yrs` : "", getGenderLabel(patient.gender)].filter(Boolean).join(" · ")
  const location = [patient.city, patient.state, patient.country].filter(Boolean).join(", ")
  const fullAddress = [patient.address, patient.city, patient.state, patient.postalCode, patient.country].filter(Boolean).join(", ")
  // A stored date that matches the record's creation date is the column default,
  // not a real visit. Imported records carry their own last-visit value, so keep
  // it as the fallback when the visit flow has no encounter for this patient.
  const storedLastVisit = patient.lastVisit && patient.lastVisit !== patient.createdAt ? patient.lastVisit : ""
  // Whichever is later: the newest encounter or the imported claim. Never moves
  // the displayed date backwards when only part of a history was imported.
  const lastVisitValue =
    latestVisitAt && (!storedLastVisit || latestVisitAt.toISOString() >= storedLastVisit)
      ? latestVisitAt.toISOString()
      : storedLastVisit

  const handlePrint = () => {
    window.print()
  }

  const handleExport = async () => {
    try {
      await assertPatientExportAllowed()
      const csv = buildCsv(["Field", "Value"], [
        { Field: "Name", Value: patient.name },
        { Field: "MRN", Value: patient.mrn },
        { Field: "Date of birth", Value: formatDate(patient.dob) },
        { Field: "Age", Value: String(patient.age) },
        { Field: "Gender", Value: patient.gender },
        { Field: "Status", Value: patient.status },
        { Field: "Department", Value: patient.department },
        { Field: "Attending physician", Value: patient.attendingPhysician },
        { Field: "Phone", Value: patient.phone },
        { Field: "Email", Value: patient.email },
        { Field: "Address", Value: fullAddress },
        { Field: "Blood type", Value: patient.bloodType },
        { Field: "Registered", Value: formatDate(patient.admissionDate) },
      ])
      downloadCsv(`patient-${patient.mrn}.csv`, csv)
      await logPatientExport(1)
      toast.success("Patient data exported")
    } catch (err) {
      toast.error(describeError(err, "export patient"))
    }
  }

  const handleArchive = async () => {
    if (!patient || isArchiving) return
    setIsArchiving(true)
    try {
      await archivePatient(patient.id, {
        archivedBy: user?.name,
        dischargeReason: dischargeReason.trim() || undefined,
      })
      toast.success(`${patient.name} moved to the archive`)
      setArchiveDialogOpen(false)
      setDischargeReason("")
      navigate("/patients")
    } catch (err) {
      console.error("Failed to archive patient:", err)
      toast.error(describeError(err, "archive patient"))
    } finally {
      setIsArchiving(false)
    }
  }

  const handleRestore = async () => {
    if (!patient || isRestoring) return
    setIsRestoring(true)
    try {
      await restoreArchivedPatient(patient.id)
      toast.success(`${patient.name} restored to the active list`)
      const fresh = await getPatient(patient.id)
      if (fresh) setPatient(mapFirestorePatient(fresh))
    } catch (err) {
      console.error("Failed to restore patient:", err)
      toast.error(describeError(err, "restore patient"))
    } finally {
      setIsRestoring(false)
    }
  }

  const handleStatusChange = async (next: Patient["status"]) => {
    if (!patient || next === patient.status || isUpdatingStatus) return
    if (!canChangeStatus) {
      toast.error("Only doctors and admins can change patient status")
      return
    }

    const previous = patient.status
    setPatient({ ...patient, status: next })
    setIsUpdatingStatus(true)
    try {
      await updatePatient(patient.id, { status: next })
      toast.success(`Status updated to ${getStatusConfig(next).label}`)
    } catch (err) {
      console.error("Failed to update patient status:", err)
      setPatient((current) => (current ? { ...current, status: previous } : current))
      toast.error(describeError(err, "update patient status"))
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const handleShare = async () => {
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title: `${patient.name} (${patient.mrn})`,
          text: `Patient record for ${patient.name}`,
          url: patientUrl,
        })
        return
      }
      await navigator.clipboard.writeText(patientUrl)
      toast.success("Patient link copied to clipboard")
    } catch (err) {
      if ((err as DOMException)?.name === "AbortError") return
      console.error("Failed to share patient:", err)
      toast.error(describeError(err, "share patient"))
    }
  }

  const scrollToSection = (sectionId: string) => {
    const node = document.getElementById(sectionId)
    if (!node) return
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
    document.getElementById(`${sectionId}-title`)?.focus({ preventScroll: true })
  }
  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10 [print-color-adjust:exact] [-webkit-print-color-adjust:exact] print:max-w-none print:space-y-4 print:pb-0">
      <a href="#identity" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-20 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary focus:shadow-lg print:hidden">
        Skip to patient record
      </a>

      {/* Sticky record header */}
      <div className="sticky top-16 z-30 -mx-1 rounded-xl border border-border/80 bg-surface/95 px-3 py-2 shadow-sm backdrop-blur sm:mx-0 sm:px-4 sm:py-3 print:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="h-11 w-11 shrink-0 p-0" aria-label="Go back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-text sm:text-base">{patient.name}</p>
                <span className="hidden font-mono text-xs text-text-muted sm:inline">{patient.mrn}</span>
              </div>
              <p className="truncate text-xs text-text-muted sm:hidden">{patient.mrn}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button variant="outline" size="sm" className="hidden h-11 sm:inline-flex" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button variant="outline" size="sm" className="hidden h-11 md:inline-flex" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            {canArchive && (patient.archivedAt ? (
              <Button variant="outline" size="sm" className="hidden h-11 lg:inline-flex" onClick={handleRestore} isLoading={isRestoring}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Restore
              </Button>
            ) : (
              <Button variant="outline" size="sm" className="hidden h-11 lg:inline-flex" onClick={() => setArchiveDialogOpen(true)}>
                <ArchiveIcon className="mr-2 h-4 w-4" />
                Archive
              </Button>
            ))}
            <Button variant="primary" size="sm" className="hidden h-11 sm:inline-flex" onClick={() => navigate(`/patients/${id}/edit`)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit record
            </Button>
            <Button variant="ghost" size="sm" className="h-11 w-11 shrink-0 p-0 sm:hidden" onClick={() => setMobileMenuOpen(true)} aria-label="Patient actions">
              <Menu className="h-5 w-5 stroke-current" />
            </Button>
          </div>
        </div>

        <nav className="mt-2 flex gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Record sections">
          {sections.map((section) => {
            const isActive = activeSection === section.id
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  isActive ? "bg-primary/10 text-primary" : "text-text-muted hover:bg-bg hover:text-text",
                )}
              >
                <span>{section.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Mobile actions */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 sm:hidden print:hidden">
          <div className="absolute inset-0 bg-slate-900/45" onClick={() => setMobileMenuOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-full max-w-sm flex-col bg-surface shadow-xl">
            <div className="flex items-center justify-between border-b border-border p-4">
              <h3 className="font-semibold text-text">Record actions</h3>
              <Button variant="ghost" size="sm" className="h-11 w-11 p-0" onClick={() => setMobileMenuOpen(false)} aria-label="Close actions">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              <Button variant="outline" className="h-11 w-full justify-start gap-3" onClick={() => { setMobileMenuOpen(false); navigate(`/patients/${id}/edit`) }}>
                <Edit className="h-4 w-4" />
                Edit record
              </Button>
              <Button variant="outline" className="h-11 w-full justify-start gap-3" onClick={() => { setMobileMenuOpen(false); handlePrint() }}>
                <Printer className="h-4 w-4" />
                Print summary
              </Button>
              {canArchive && (patient.archivedAt ? (
                <Button variant="outline" className="h-11 w-full justify-start gap-3" onClick={() => { setMobileMenuOpen(false); void handleRestore() }} isLoading={isRestoring}>
                  <RotateCcw className="h-4 w-4" />
                  Restore from archive
                </Button>
              ) : (
                <Button variant="outline" className="h-11 w-full justify-start gap-3" onClick={() => { setMobileMenuOpen(false); setArchiveDialogOpen(true) }}>
                  <ArchiveIcon className="h-4 w-4" />
                  Archive patient
                </Button>
              ))}
              <Button variant="outline" className="h-11 w-full justify-start gap-3" onClick={() => { setMobileMenuOpen(false); handleExport() }}>
                <Download className="h-4 w-4" />
                Export data
              </Button>
              <Button variant="outline" className="h-11 w-full justify-start gap-3" onClick={() => { setMobileMenuOpen(false); handleShare() }}>
                <Share2 className="h-4 w-4" />
                Share patient
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Identity & administrative summary */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface print:overflow-visible print:rounded-none print:border-x-0 print:border-t-0">
        <div className="border-b border-border bg-primary/[0.03] px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            <div className="flex min-w-0 gap-4 sm:gap-5">
              <Avatar className="h-16 w-16 shrink-0 ring-1 ring-border sm:h-20 sm:w-20">
                <AvatarImage src="" alt={patient.name} />
                <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary sm:text-xl">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{patient.name}</h1>
                  {canChangeStatus ? (
                    <StatusControl status={patient.status} onChange={handleStatusChange} disabled={isUpdatingStatus} />
                  ) : (
                    <StatusBadge status={patient.status} />
                  )}
                  {patient.archivedAt && <Badge variant="secondary">Archived</Badge>}
                </div>
                <p className="mt-2 text-sm text-text-muted">
                  <span className="font-mono text-[13px] text-text">{patient.mrn}</span>
                  <span className="mx-2 text-border">|</span>
                  {ageSex}
                  {location && <><span className="mx-2 text-border">|</span>{location}</>}
                </p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  {patient.phone && (
                    <a href={`tel:${patient.phone}`} className="inline-flex min-h-6 items-center gap-2 text-primary hover:underline">
                      <Phone className="h-4 w-4 text-text-muted" />
                      {patient.phone}
                    </a>
                  )}
                  {patient.email && (
                    <a href={`mailto:${patient.email}`} className="inline-flex min-h-6 items-center gap-2 text-primary hover:underline">
                      <Mail className="h-4 w-4 text-text-muted" />
                      <span className="break-all">{patient.email}</span>
                    </a>
                  )}
                </div>
                {patient.allergies.length > 0 && (
                  <div className="mt-4 flex flex-col gap-1.5 rounded-lg border border-red-200/80 bg-red-50/70 px-3 py-2 text-sm text-red-900 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200 sm:flex-row sm:items-start">
                    <span className="flex shrink-0 items-center gap-1.5 font-medium">
                      <AlertTriangle className="h-4 w-4" />
                      Allergies
                    </span>
                    <p className="min-w-0 sm:ml-1">{patient.allergies.join(", ")}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border/80 pt-4 sm:grid-cols-3 xl:min-w-[24rem] xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
              <Field label="Department" value={patient.department} icon={<Building2 className="h-4 w-4" />} />
              <Field label="Attending physician" value={patient.attendingPhysician} icon={<Stethoscope className="h-4 w-4" />} />
              <Field label="Registered" value={patient.admissionDate ? formatDate(patient.admissionDate) : ""} icon={<Calendar className="h-4 w-4" />} />
              <Field label="Last visit" value={lastVisitValue ? formatDate(lastVisitValue) : ""} icon={<Clock className="h-4 w-4" />} />
              <Field label="Blood type" value={patient.bloodType} icon={<Heart className="h-4 w-4" />} />
              <Field label="Insurance" value={patient.insurance.provider} icon={<Shield className="h-4 w-4" />} />
            </div>
          </div>

          {patient.archivedAt && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              <ArchiveIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                This record is archived{patient.dischargeReason ? `: ${patient.dischargeReason}` : "."}
              </p>
            </div>
          )}
        </div>

        <div className="px-5 sm:px-7">
          <SectionBand id="identity" title="Demographics & contact" icon={<User className="h-4 w-4" />}>
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
              <Field label="Full name" value={patient.name} />
              <Field label="Medical record number" value={patient.mrn} mono />
              <Field label="Date of birth" value={patient.dob ? `${formatDate(patient.dob)} (${patient.age} yrs)` : ""} />
              <Field label="Gender" value={getGenderLabel(patient.gender)} />
              <Field label="Marital status" value={patient.maritalStatus} />
              <Field label="Occupation" value={patient.occupation} />
              <Field label="Nationality" value={patient.nationality} />
              <Field label="Blood type" value={patient.bloodType} />
            </div>
            <div className="mt-6 grid gap-x-8 gap-y-5 border-t border-border/70 pt-5 sm:grid-cols-2 xl:grid-cols-4">
              <Field label="Phone" value={patient.phone} icon={<Phone className="h-4 w-4" />} />
              <Field label="Email" value={patient.email} icon={<Mail className="h-4 w-4" />} />
              <div className="sm:col-span-2">
                <Field label="Address" value={fullAddress} icon={<MapPin className="h-4 w-4" />} />
              </div>
            </div>
          </SectionBand>

          <SectionBand id="medical" title="Medical background" icon={<Heart className="h-4 w-4" />}>
            <div className="grid gap-6 xl:grid-cols-2">
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">Current conditions</p>
                {patient.conditions.length > 0 ? (
                  <ul className="space-y-2">
                    {patient.conditions.map((condition, index) => (
                      <li key={index} className="flex items-start gap-3 rounded-lg border border-border/70 bg-bg/60 px-3 py-2.5 text-sm text-text">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        <span>{condition}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-text-muted">No current conditions recorded.</p>
                )}
              </div>
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">Clinical notes</p>
                {patient.notes ? (
                  <p className="whitespace-pre-wrap text-sm leading-7 text-text">{patient.notes}</p>
                ) : (
                  <p className="text-sm text-text-muted">No clinical notes recorded.</p>
                )}
              </div>
            </div>
            <div className="mt-6 grid gap-6 border-t border-border/70 pt-5 md:grid-cols-3">
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">Past surgeries</p>
                {patient.surgeries.length > 0 ? (
                  <ul className="space-y-2">
                    {patient.surgeries.map((surgery, index) => (
                      <li key={index} className="flex items-start gap-2.5 text-sm text-text">
                        <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
                        <span>{surgery}</span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-text-muted">No surgeries recorded.</p>}
              </div>
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">Family history</p>
                {patient.familyHistory.length > 0 ? (
                  <ul className="space-y-2">
                    {patient.familyHistory.map((item, index) => (
                      <li key={index} className="flex items-start gap-2.5 text-sm text-text">
                        <User className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-text-muted">No family history recorded.</p>}
              </div>
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">Immunizations</p>
                {patient.immunizations.length > 0 ? (
                  <ul className="space-y-2">
                    {patient.immunizations.map((imm, index) => (
                      <li key={index} className="flex items-start gap-2.5 text-sm text-text">
                        <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        <span>{imm}</span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-text-muted">No immunizations recorded.</p>}
              </div>
            </div>
          </SectionBand>

          <SectionBand id="medications" title="Medications" icon={<Pill className="h-4 w-4" />} count={patient.medications.length}>
            {patient.medications.length > 0 ? (
              <div className="divide-y divide-border/70 rounded-xl border border-border/70">
                {patient.medications.map((med, index) => (
                  <div key={index} className="flex items-center gap-3 px-4 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/[0.07] text-primary">
                      <Pill className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 text-sm text-text">{med}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted">No medications recorded.</p>
            )}
          </SectionBand>

          <SectionBand id="allergies" title="Allergies" icon={<AlertTriangle className="h-4 w-4" />} count={patient.allergies.length}>
            {patient.allergies.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {patient.allergies.map((allergy, index) => (
                  <span key={index} className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-800 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {allergy}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted">No known allergies recorded.</p>
            )}
          </SectionBand>

          <SectionBand id="contacts" title="Emergency contacts" icon={<Phone className="h-4 w-4" />} count={patient.emergencyContacts.length}>
            {patient.emergencyContacts.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {patient.emergencyContacts.map((contact, index) => (
                  <div key={index} className={cn("rounded-xl border p-4", contact.isPrimary ? "border-primary/25 bg-primary/[0.03]" : "border-border/70 bg-bg/30")}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-text">{contact.name || "Unnamed contact"}</p>
                          {contact.isPrimary && <Badge variant="primary">Primary</Badge>}
                        </div>
                        <p className="mt-1 text-sm text-text-muted">{contact.relationship || "Relationship not recorded"}</p>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 shrink-0 text-text-muted" />
                        {contact.phone ? <a href={`tel:${contact.phone}`} className="text-primary hover:underline">{contact.phone}</a> : <span className="text-text-muted">No phone recorded</span>}
                      </div>
                      {contact.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 shrink-0 text-text-muted" />
                          <a href={`mailto:${contact.email}`} className="min-w-0 break-all text-primary hover:underline">{contact.email}</a>
                        </div>
                      )}
                      {contact.address && (
                        <div className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
                          <span className="text-text-muted">{contact.address}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted">No emergency contacts recorded.</p>
            )}
          </SectionBand>

          <SectionBand id="insurance" title="Insurance & billing" icon={<Shield className="h-4 w-4" />}>
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="rounded-xl border border-border/70 bg-bg/30 p-4 sm:p-5">
                <p className="mb-4 text-sm font-medium text-text">Primary coverage</p>
                <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  <Field label="Provider" value={patient.insurance.provider} />
                  <Field label="Plan type" value={patient.insurance.planType} />
                  <Field label="Policy number" value={patient.insurance.policyNumber} mono />
                  <Field label="Group number" value={patient.insurance.groupNumber} mono />
                  <Field label="Member ID" value={patient.insurance.memberId} mono />
                  <Field label="Effective date" value={patient.insurance.effectiveDate ? formatDate(patient.insurance.effectiveDate) : ""} />
                  <Field label="Expiry date" value={patient.insurance.expiryDate ? formatDate(patient.insurance.expiryDate) : ""} />
                  <Field label="Co-pay" value={patient.insurance.copayAmount} />
                  <Field label="Deductible" value={patient.insurance.deductibleAmount} />
                </div>
                {patient.insurance.coverageNotes && (
                  <div className="mt-5 border-t border-border/70 pt-4">
                    <Field label="Coverage notes" value={patient.insurance.coverageNotes} />
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border/70 bg-bg/30 p-4 sm:p-5">
                <p className="mb-4 text-sm font-medium text-text">Secondary coverage</p>
                {patient.insurance.secondaryInsurance ? (
                  <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    <Field label="Provider" value={patient.insurance.secondaryProvider} />
                    <Field label="Policy number" value={patient.insurance.secondaryPolicyNumber} mono />
                  </div>
                ) : (
                  <p className="text-sm text-text-muted">No secondary insurance recorded.</p>
                )}
              </div>
            </div>
          </SectionBand>
          <SectionBand id="documents" title="Documents" icon={<FileText className="h-4 w-4" />} count={documents.length}>
            <div className="space-y-4">
              <div className="space-y-3 rounded-xl border border-dashed border-border bg-bg/40 p-4 print:hidden">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="min-w-0 flex-1 sm:max-w-xs">
                    <Select
                      label="Category"
                      value={uploadCategory}
                      onChange={(value) => setUploadCategory(value as PatientDocumentCategory)}
                      options={documentCategoryOptions}
                      disabled={isUploading}
                    />
                  </div>
                  <Button variant="outline" onClick={handleUploadClick} isLoading={isUploading} className="h-12">
                    {!isUploading && <Upload className="h-4 w-4" />}
                    Upload document
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept={ALLOWED_DOCUMENT_MIME_TYPES.join(",")}
                    onChange={handleFileSelected}
                  />
                </div>
                <p className="text-xs text-text-muted">
                  PDF, images, Word, Excel, or plain text. Max {formatFileSize(MAX_DOCUMENT_SIZE_BYTES)}.
                </p>
              </div>

              {isLoadingDocuments ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-text-muted">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading documents...
                </div>
              ) : documents.length === 0 ? (
                <EmptyState
                  icon={<FileText className="h-full w-full" />}
                  title="No documents yet"
                  description="Upload lab results, imaging reports, consent forms, or other files for this patient."
                  action={{
                    label: "Upload document",
                    onClick: handleUploadClick,
                    variant: "outline",
                    icon: <Upload className="h-4 w-4" />,
                  }}
                />
              ) : (
                <div className="overflow-hidden rounded-xl border border-border/70 print:overflow-visible">
                  <div className="hidden grid-cols-[minmax(0,1fr)_9rem_8rem_8.5rem] gap-3 border-b border-border/70 bg-bg/50 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-text-muted md:grid">
                    <span>Name</span>
                    <span>Category</span>
                    <span>Added</span>
                    <span className="text-right">Actions</span>
                  </div>
                  <div className="divide-y divide-border/70">
                    {documents.map((doc) => {
                      const isOpening = openingDocumentId === doc.id
                      const isDownloading = downloadingDocumentId === doc.id
                      const isDeleting = deletingDocumentId === doc.id
                      const isBusy = isOpening || isDownloading || isDeleting
                      return (
                        <div key={doc.id} className="grid gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_9rem_8rem_8.5rem] md:items-center">
                          <div className="min-w-0">
                            <div className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-bg text-text-muted">
                                <FileText className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-text" title={doc.name}>{doc.name}</p>
                                <p className="mt-0.5 text-xs text-text-muted">
                                  {getDocumentTypeLabel(doc)} • {formatFileSize(doc.sizeBytes)}
                                  {doc.uploadedByName ? ` • by ${doc.uploadedByName}` : ""}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-text-muted md:text-sm">
                            <span className="md:hidden">Category: </span>
                            <span className="capitalize">{documentCategoryOptions.find((o) => o.value === doc.category)?.label || doc.category}</span>
                          </div>
                          <div className="text-xs text-text-muted md:text-sm">
                            <span className="md:hidden">Added: </span>
                            {formatDate(doc.createdAt.toISOString())}
                          </div>
                          <div className="flex items-center gap-1 md:justify-end">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-11 w-11" aria-label={`Open ${doc.name}`} disabled={isBusy} onClick={() => handleOpenDocument(doc)}>
                                  {isOpening ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Open</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-11 w-11" aria-label={`Download ${doc.name}`} disabled={isBusy} onClick={() => handleDownloadDocument(doc)}>
                                  {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Download</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-11 w-11 text-danger hover:bg-danger/10 hover:text-danger" aria-label={`Delete ${doc.name}`} disabled={isBusy} onClick={() => handleDeleteDocument(doc)}>
                                  {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Delete</TooltipContent>
                            </Tooltip>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </SectionBand>
          {canViewHistory && (
            <SectionBand id="history" title="Clinical history" icon={<History className="h-4 w-4" />}>
              <p className="mb-5 rounded-lg bg-primary/[0.04] px-3 py-2 text-xs text-text-muted">
                Clinical background for doctor review. Visible only to doctors.
              </p>

              {isLoadingHistory ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-text-muted">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading patient history...
                </div>
              ) : historyError ? (
                <div className="rounded-lg border border-danger/20 bg-danger/5 p-4 text-sm text-danger">{historyError}</div>
              ) : !history ? (
                <p className="text-sm text-text-muted">No history available.</p>
              ) : (
                <div className="space-y-7">
                  <div className="grid gap-6 xl:grid-cols-2">
                    <div>
                      <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">Consultation diagnoses</p>
                      {history.consultations.flatMap((c) => c.diagnosis).filter(Boolean).length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {Array.from(new Set(history.consultations.flatMap((c) => c.diagnosis).filter(Boolean))).map((diagnosis, index) => (
                            <span key={index} className="rounded-full border border-border bg-bg/50 px-3 py-1.5 text-sm text-text">{diagnosis}</span>
                          ))}
                        </div>
                      ) : <p className="text-sm text-text-muted">No consultation diagnoses recorded.</p>}
                    </div>
                    <div>
                      <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">Prescribed during visits</p>
                      {history.prescriptions.length > 0 ? (
                        <div className="space-y-2">
                          {history.prescriptions.slice(0, 10).map((rx) => (
                            <div key={rx.id} className="rounded-lg border border-border/70 bg-bg/40 px-3 py-2.5">
                              <p className="text-sm text-text">{rx.items.map((item) => item.name).filter(Boolean).join(", ") || "Prescription"}</p>
                              <p className="mt-1 text-xs text-text-muted">
                                {formatDate(rx.createdAt.toISOString())} • <span className="capitalize">{rx.status}</span>
                                {rx.requestedByName ? ` • by ${rx.requestedByName}` : ""}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : <p className="text-sm text-text-muted">No prescriptions recorded.</p>}
                    </div>
                  </div>

                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">
                      <Beaker className="h-3.5 w-3.5" /> Lab orders
                    </p>
                    {history.labOrders.length > 0 ? (
                      <div className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70">
                        {history.labOrders.map((order) => (
                          <div key={order.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <p className="text-sm text-text">{order.tests.join(", ") || "Lab order"}</p>
                              <p className="mt-1 text-xs text-text-muted">
                                {formatDate(order.createdAt.toISOString())}
                                {order.requestedByName ? ` • requested by ${order.requestedByName}` : ""}
                                {order.notes ? ` • ${order.notes}` : ""}
                              </p>
                            </div>
                            <div className="flex shrink-0 flex-wrap gap-2">
                              <Badge variant={order.status === "fulfilled" ? "success" : order.status === "rejected" ? "danger" : "secondary"} className="capitalize">
                                {order.status.replace("-", " ")}
                              </Badge>
                              <Badge variant={order.paymentStatus === "paid" || order.paymentStatus === "covered" || order.paymentStatus === "waived" ? "success" : "warning"} className="capitalize">
                                {order.paymentStatus}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : <p className="text-sm text-text-muted">No lab tests have been recommended.</p>}
                  </div>

                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">
                      <Activity className="h-3.5 w-3.5" /> Vitals
                    </p>
                    {history.vitals.length > 0 ? (
                      <div className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70">
                        {history.vitals.slice(0, 20).map((reading) => (
                          <div key={reading.id} className="px-4 py-3">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-medium text-text">{formatDate(reading.recordedAt.toISOString())}</p>
                              <p className="text-xs text-text-muted">{reading.recordedByName ? `Recorded by ${reading.recordedByName}` : "Recorded"}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3 lg:grid-cols-4">
                              <p><span className="text-text-muted">Temp</span> <span className="ml-1 tabular-nums">{reading.temperature ?? "—"}{reading.temperature != null ? "°C" : ""}</span></p>
                              <p><span className="text-text-muted">BP</span> <span className="ml-1 tabular-nums">{reading.bloodPressureSystolic ?? "—"}/{reading.bloodPressureDiastolic ?? "—"}</span></p>
                              <p><span className="text-text-muted">Pulse</span> <span className="ml-1 tabular-nums">{reading.pulse ?? "—"}{reading.pulse != null ? " bpm" : ""}</span></p>
                              <p><span className="text-text-muted">SpO₂</span> <span className="ml-1 tabular-nums">{reading.spo2 ?? "—"}{reading.spo2 != null ? "%" : ""}</span></p>
                              <p><span className="text-text-muted">Weight</span> <span className="ml-1 tabular-nums">{reading.weight ?? "—"}{reading.weight != null ? " kg" : ""}</span></p>
                              <p><span className="text-text-muted">Height</span> <span className="ml-1 tabular-nums">{reading.height ?? "—"}{reading.height != null ? " cm" : ""}</span></p>
                              <p><span className="text-text-muted">Blood sugar</span> <span className="ml-1 tabular-nums">{reading.bloodSugar ?? "—"}</span></p>
                            </div>
                            {reading.notes && <p className="mt-1.5 text-xs text-text-muted">Notes: {reading.notes}</p>}
                          </div>
                        ))}
                      </div>
                    ) : <p className="text-sm text-text-muted">No vitals have been recorded for this patient.</p>}
                  </div>

                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-text-muted">
                      <Clock className="h-3.5 w-3.5" /> Visit history
                    </p>
                    {history.visits.length > 0 ? (
                      <div className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70">
                        {history.visits.map((visit) => (
                          <div key={visit.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-sm text-text">Visit on {formatDate(visit.checkedInAt.toISOString())}</p>
                              <p className="mt-1 text-xs text-text-muted">
                                {visit.payerType.toUpperCase()} • {visit.status.replace(/-/g, " ")}
                                {visit.doctorName ? ` • ${visit.doctorName}` : ""}
                              </p>
                            </div>
                            <Button variant="outline" size="sm" className="h-11 shrink-0" onClick={() => navigate(`/visits/${visit.id}`)}>
                              Open visit
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : <p className="text-sm text-text-muted">No visit history found for this patient.</p>}
                  </div>
                </div>
              )}
            </SectionBand>
          )}
        </div>
      </div>

      {/* Archive confirmation */}
      <Dialog open={archiveDialogOpen} onOpenChange={(open) => !open && setArchiveDialogOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Archive this patient?</DialogTitle>
            <DialogDescription>
              {patient.name} ({patient.mrn}) will be moved out of the active patient list into the
              archive. Nothing is deleted — the full record is kept and can be restored at any time.
            </DialogDescription>
          </DialogHeader>

          <div>
            <label htmlFor="discharge-reason" className="mb-1.5 block text-sm font-medium text-text">
              Discharge reason <span className="font-normal text-text-muted">(optional)</span>
            </label>
            <Input
              id="discharge-reason"
              placeholder="e.g. Recovered, discharged with medication"
              value={dischargeReason}
              onChange={(event) => setDischargeReason(event.target.value)}
              disabled={isArchiving}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setArchiveDialogOpen(false)} disabled={isArchiving}>
              Cancel
            </Button>
            <Button type="button" onClick={handleArchive} isLoading={isArchiving} className="gap-2">
              {!isArchiving && <ArchiveIcon className="h-4 w-4" />}
              Archive patient
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
