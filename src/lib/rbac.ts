import { OrganizationMember, User } from "./types";

export type EffectiveRole = "guest" | "citizen" | "community" | "authority" | "admin";

export interface RbacCapabilities {
  effectiveRole: EffectiveRole;
  roleLabel: string;
  roleShort: string;
  roleBadgeBg: string;
  organizationName: string | null;
  verifiedCommunities: OrganizationMember[];
  verifiedAuthorities: OrganizationMember[];
  pendingMemberships: OrganizationMember[];

  // Exact 1-to-1 permission flags matching Go backend handlers
  canCreateReport: boolean;
  canModerateReports: boolean;
  canCreateActivity: boolean;
  canManageActivity: (organizationId: string) => boolean;
  canReviewProposals: boolean;
  canPublishServices: boolean;
  canVerifyOrganizations: boolean;
  canAccessAdminGovernance: boolean;
  canCommentOfficial: boolean;

  permissionChips: string[];
}

export function getRbacCapabilities(
  user: User | null | undefined,
  memberships: OrganizationMember[] = []
): RbacCapabilities {
  if (!user) {
    return {
      effectiveRole: "guest",
      roleLabel: "Publik (Tanpa Login)",
      roleShort: "Publik",
      roleBadgeBg: "bg-[#EAF0E7]",
      organizationName: null,
      verifiedCommunities: [],
      verifiedAuthorities: [],
      pendingMemberships: [],
      canCreateReport: false,
      canModerateReports: false,
      canCreateActivity: false,
      canManageActivity: () => false,
      canReviewProposals: false,
      canPublishServices: false,
      canVerifyOrganizations: false,
      canAccessAdminGovernance: false,
      canCommentOfficial: false,
      permissionChips: ["Lihat Peta & Isu", "Audit Before/After", "Unduh CSV Terbuka"],
    };
  }

  const verifiedCommunities = memberships.filter(
    (m) =>
      m.organization?.verification_status === "verified" &&
      (m.organization.type === "community" || m.organization.type === "educational")
  );

  const verifiedAuthorities = memberships.filter(
    (m) =>
      m.organization?.verification_status === "verified" &&
      m.organization.type === "authority"
  );

  const pendingMemberships = memberships.filter(
    (m) => m.organization?.verification_status === "pending"
  );

  const isAdmin = user.system_role === "admin";
  const isAuthority = verifiedAuthorities.length > 0;
  const isCommunity = verifiedCommunities.length > 0;

  let effectiveRole: EffectiveRole = "citizen";
  let roleLabel = "Warga & Relawan";
  let roleShort = "Warga";
  let roleBadgeBg = "bg-[#E5E7EB]";
  let organizationName: string | null = null;
  let permissionChips: string[] = [
    "Buat Laporan + Radar 400m",
    "Dukung & Vote 1-Akun-1-Suara",
    "Daftar Relawan Aksi",
  ];

  if (isAdmin) {
    effectiveRole = "admin";
    roleLabel = "Administrator Platform";
    roleShort = "Admin";
    roleBadgeBg = "bg-[#FDE047]";
    organizationName = "Tata Kelola CIVORA";
    permissionChips = [
      "Verifikasi Organisasi",
      "Moderasi Laporan & Voice",
      "Kurasi Layanan & Kategori",
      "Audit Log & Kelola User",
    ];
  } else if (isAuthority) {
    effectiveRole = "authority";
    roleLabel = "Mitra Instansi Terverifikasi";
    roleShort = "Instansi";
    roleBadgeBg = "bg-[#7DD3FC]";
    organizationName = verifiedAuthorities[0]?.organization?.name || "Mitra Instansi";
    permissionChips = [
      "Verifikasi & Update Status Laporan",
      "Tanggapan Resmi & Status Voice",
      "Kurasi Direktori Layanan Publik",
    ];
  } else if (isCommunity) {
    effectiveRole = "community";
    roleLabel = "Komunitas / Kampus Terverifikasi";
    roleShort = "Komunitas";
    roleBadgeBg = "bg-[#86EFAC]";
    organizationName = verifiedCommunities[0]?.organization?.name || "Komunitas Mitra";
    permissionChips = [
      "Inisiasi Aksi Relawan",
      "Presensi Kehadiran Relawan",
      "Publikasi Bukti Before/After",
    ];
  }

  return {
    effectiveRole,
    roleLabel,
    roleShort,
    roleBadgeBg,
    organizationName,
    verifiedCommunities,
    verifiedAuthorities,
    pendingMemberships,
    canCreateReport: true,
    canModerateReports: isAdmin || isAuthority,
    canCreateActivity: isAdmin || isCommunity,
    canManageActivity: (orgId: string) =>
      isAdmin || verifiedCommunities.some((m) => m.organization_id === orgId),
    canReviewProposals: isAdmin || isAuthority,
    canPublishServices: isAdmin || isAuthority,
    canVerifyOrganizations: isAdmin,
    canAccessAdminGovernance: isAdmin,
    canCommentOfficial: isAdmin || isAuthority,
    permissionChips,
  };
}
