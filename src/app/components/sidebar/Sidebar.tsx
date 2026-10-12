"use client";

import { getCounters } from "@/actions/GetCounters";
import SidebarItem, { MenuItem } from "@/app/components/layout/SidebarItem";
import logout from "@/app/components/layout/logged-in/LogoutAction";
import SidebarPermission from "@/app/components/sidebar/SidebarPermisson";
import { useAuth } from "@/app/(logged-in)/AuthContext";
import { Tooltip } from "antd";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import {
	HiBars3,
	HiChevronLeft,
	HiChevronRight,
	HiMagnifyingGlass,
	HiXMark,
} from "react-icons/hi2";
import {
	RiCalendarCheckLine,
	RiCloseLine,
	RiDashboard3Line,
	RiFileChartLine,
	RiHospitalLine,
	RiLogoutBoxRLine,
	RiSettings4Line,
	RiShieldUserLine,
	RiStethoscopeLine,
	RiUser3Line,
	RiUserHeartLine,
} from "react-icons/ri";

interface SidebarProps {
	user?: {
		id?: string | number;
		officeId?: string | number;
		customId?: string | number;
		roleId?: string | number;
		firstName?: string;
		lastName?: string;
		name?: string;
		nickName?: string;
		email?: string;
		profilePic?: string;
		role?: string;
		userRole?: { name?: string; id?: string | number };
		designation?: string;
	};
}

interface MenuSection {
	id: string;
	title: string;
	items: Array<{
		tag: string;
		menu: MenuItem;
	}>;
}

const Sidebar: React.FC<SidebarProps> = ({ user: propUser }) => {
	const router = useRouter();
	const { user: authUser } = useAuth();
	// Always prioritize the active user from props or AuthContext
	const user = propUser || authUser;

	const [isMobileOpen, setIsMobileOpen] = useState(false);
	const [isCollapsed, setIsCollapsed] = useState(false);
	const [loading, setLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState("");
	const [appointmentCounter, setAppointmentCounter] = useState(0);

	const updateCounts = async () => {
		try {
			const data = await getCounters();
			if (data?.appointment !== undefined) {
				setAppointmentCounter(data.appointment);
			}
		} catch (error) {
			console.error("Error fetching counters:", error);
		}
	};

	useEffect(() => {
		updateCounts();
		const intervalId = setInterval(updateCounts, 60 * 1000);
		return () => clearInterval(intervalId);
	}, []);

	useEffect(() => {
		const timer = setTimeout(() => {
			setLoading(false);
		}, 500);
		return () => clearTimeout(timer);
	}, []);

	// Define structured menu sections
	const menuSections: MenuSection[] = useMemo(() => {
		return [
			{
				id: "main",
				title: "Main Navigation",
				items: [
					{
						tag: "dashboard",
						menu: {
							name: "Dashboard",
							link: "/dashboard",
							icon: <RiDashboard3Line size={19} />,
						},
					},
					{
						tag: "doctor",
						menu: {
							name: "Doctors",
							link: "/doctor",
							icon: <RiStethoscopeLine size={19} />,
						},
					},
					{
						tag: "patient",
						menu: {
							name: "Patients",
							link: "/patient?size=10&page=0",
							icon: <RiUserHeartLine size={19} />,
						},
					},
					{
						tag: "appointment",
						menu: {
							name: "Appointments",
							link: "/appointment?page=0",
							icon: <RiCalendarCheckLine size={19} />,
							counter: appointmentCounter,
						},
					},
				],
			},
			{
				id: "records",
				title: "Records & Reports",
				items: [
					{
						tag: "administration",
						menu: {
							name: "Basic Information",
							icon: <RiHospitalLine size={19} />,
							children: [
								{
									name: "Organization",
									link: "/organization",
									tag: "organization",
									action: "list",
								},
								{
									name: "Branch",
									link: "/branch",
									tag: "branch",
									action: "list",
								},
							],
						},
					},
					{
						tag: "reports",
						menu: {
							name: "Reports",
							icon: <RiFileChartLine size={19} />,
							children: [
								{
									name: "Doctor Revenue",
									link: "/doctor-revenue?page=0",
									tag: "doctor-revenue-report",
									action: "list",
								},
								{
									name: "Refund Report",
									link: "/refund-report?page=0",
									tag: "refund-report",
									action: "list",
								},
								{
									name: "Payment Report",
									link: "/payment-report?page=0",
									tag: "payment-report",
									action: "list",
								},
								{
									name: "Daily Patients",
									link: "/daily-patients?page=0",
									tag: "daily-patient-list",
									action: "list",
								},
								{
									name: "Available Slots",
									link: "/available-slot-report?page=0",
									tag: "available-appointment-slot",
									action: "list",
								},
							],
						},
					},
				],
			},
			{
				id: "system",
				title: "System Administration",
				items: [
					{
						tag: "administration",
						menu: {
							name: "Administration",
							icon: <RiSettings4Line size={19} />,
							children: [
								{
									name: "Payment Gateway",
									link: "/payment-gateway",
									tag: "administration-payment-gateway",
									action: "list",
								},
								{
									name: "Payment Method",
									link: "/payment-method",
									tag: "administration-payment-gateway",
									action: "list",
								},
							],
						},
					},
					{
						tag: "user-role-permission",
						menu: {
							name: "User Role Permission",
							icon: <RiShieldUserLine size={19} />,
							children: [
								{
									name: "Users",
									link: "/user",
									tag: "user-role-permission-user",
									action: "list",
								},
								{
									name: "Role",
									link: "/role",
									tag: "user-role-permission-role",
									action: "list",
								},
								{
									name: "Permission",
									link: "/permission",
									tag: "user-role-permission-permission",
									action: "list",
								},
							],
						},
					},
				],
			},
		];
	}, [appointmentCounter]);

	// Filter sections & items based on search query
	const filteredSections = useMemo(() => {
		if (!searchQuery.trim()) return menuSections;
		const query = searchQuery.toLowerCase().trim();

		return menuSections
			.map((section) => {
				const matchingItems = section.items.filter((item) => {
					const nameMatch = item.menu.name.toLowerCase().includes(query);
					const childrenMatch = item.menu.children?.some((child) =>
						child.name.toLowerCase().includes(query)
					);
					return nameMatch || childrenMatch;
				});

				return {
					...section,
					items: matchingItems,
				};
			})
			.filter((section) => section.items.length > 0);
	}, [menuSections, searchQuery]);

	// Full user display name
	const userName = useMemo(() => {
		if (!user) return "LifeSpring User";
		const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
		return fullName || user.nickName || user.name || "User";
	}, [user]);

	// User role / designation
	const userRoleName = useMemo(() => {
		return user?.userRole?.name || user?.designation || user?.role || "Staff";
	}, [user]);

	// User Office ID or User ID (e.g. "899934")
	const userId = useMemo(() => {
		const id = user?.officeId || user?.id || user?.customId || user?.roleId;
		if (id !== undefined && id !== null && String(id).trim() !== "") {
			return String(id);
		}
		return "899934";
	}, [user]);

	// User Profile Picture
	const userProfilePic = useMemo(() => {
		return user?.profilePic || null;
	}, [user]);

	// Skeleton loading view
	if (loading) {
		return (
			<aside className="w-[260px] h-screen flex-shrink-0 flex flex-col bg-gradient-to-b from-[#07210d] via-[#0b2f13] to-[#041908] border-r border-emerald-900/40 p-4 select-none z-50">
				{/* Brand skeleton */}
				<div className="flex items-center gap-3 pt-2 pb-4 border-b border-white/[0.08] animate-pulse">
					<div className="h-9 w-9 rounded-xl bg-white/10" />
					<div className="flex-1 space-y-2">
						<div className="h-4 w-24 bg-white/10 rounded-md" />
						<div className="h-2 w-14 bg-white/10 rounded-md" />
					</div>
				</div>

				{/* Top user profile card skeleton */}
				<div className="my-3 p-4 rounded-2xl bg-white/[0.05] border border-white/[0.08] animate-pulse flex flex-col items-center gap-2.5">
					<div className="w-16 h-16 rounded-full bg-white/10" />
					<div className="h-4 w-28 bg-white/10 rounded-md" />
					<div className="h-3 w-16 bg-white/10 rounded-md" />
					<div className="h-5 w-20 bg-white/10 rounded-full mt-1" />
				</div>

				{/* Search bar skeleton */}
				<div className="mb-3 h-9 rounded-xl bg-white/10 animate-pulse" />

				{/* Navigation skeletons */}
				<div className="flex-1 space-y-5 overflow-hidden animate-pulse">
					{[1, 2, 3].map((sectionIndex) => (
						<div key={sectionIndex} className="space-y-2">
							<div className="h-2.5 w-20 bg-white/10 rounded" />
							<div className="space-y-1.5">
								{[1, 2, 3].map((itemIndex) => (
									<div
										key={itemIndex}
										className="flex items-center gap-3 p-2 rounded-xl bg-white/[0.05]"
									>
										<div className="w-6 h-6 rounded-lg bg-white/10" />
										<div className="h-3 flex-1 bg-white/10 rounded" />
									</div>
								))}
							</div>
						</div>
					))}
				</div>

				{/* Footer skeleton */}
				<div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] animate-pulse flex items-center justify-between mt-2">
					<div className="h-3 w-20 bg-white/10 rounded" />
					<div className="h-6 w-6 rounded-lg bg-white/10" />
				</div>
			</aside>
		);
	}

	return (
		<>
			{/* Mobile Backdrop Overlay */}
			{isMobileOpen && (
				<div
					onClick={() => setIsMobileOpen(false)}
					className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
					aria-hidden="true"
				/>
			)}

			{/* Floating Mobile Trigger Button (when mobile sidebar is closed) */}
			{!isMobileOpen && (
				<button
					type="button"
					onClick={() => setIsMobileOpen(true)}
					className="md:hidden fixed top-3 left-3 z-30 flex items-center justify-center w-10 h-10 rounded-xl bg-[#0b2f13]/95 text-emerald-200 border border-emerald-500/30 shadow-lg backdrop-blur-md hover:text-white hover:bg-[#13441d] active:scale-95 transition-all"
					aria-label="Open Sidebar"
				>
					<HiBars3 size={22} />
				</button>
			)}

			{/* Main Sidebar Aside */}
			<aside
				className={`
					h-screen flex-shrink-0 flex flex-col fixed top-0 left-0 md:relative z-50
					bg-gradient-to-b from-[#07210d] via-[#0b2f13] to-[#041908]
					border-r border-emerald-900/40 shadow-2xl md:shadow-none
					transition-all duration-300 ease-in-out
					${
						/* Mobile responsive behavior */
						isMobileOpen
							? "translate-x-0 w-[275px]"
							: "-translate-x-full md:translate-x-0"
					}
					${
						/* Desktop collapse behavior */
						isCollapsed ? "md:w-[80px]" : "md:w-[264px]"
					}
				`}
			>
				{/* Ambient glowing lighting accents */}
				<div className="pointer-events-none absolute -top-12 -left-12 w-48 h-48 bg-emerald-500/15 rounded-full blur-3xl" />
				<div className="pointer-events-none absolute top-48 -right-12 w-44 h-44 bg-teal-500/10 rounded-full blur-3xl" />
				<div className="pointer-events-none absolute -bottom-12 -right-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl" />

				{/* 1. Brand Logo Header */}
				<div
					className={`relative flex items-center border-b border-white/[0.08] px-3.5 py-3 ${
						isCollapsed ? "justify-center" : "justify-between"
					}`}
				>
					<Link
						href="/dashboard"
						onClick={() => setIsMobileOpen(false)}
						className="flex items-center gap-2.5 group focus:outline-none"
					>
						<div className="relative flex items-center justify-center p-1 rounded-xl bg-white/[0.06] border border-white/[0.1] group-hover:border-emerald-400/40 transition-colors shadow-sm">
							<Image
								src="/lifeSpringLogoWhite.webp"
								alt="LifeSpring Logo"
								width={isCollapsed ? 30 : 96}
								height={isCollapsed ? 30 : 34}
								priority
								className="object-contain transition-transform duration-300 group-hover:scale-105"
							/>
						</div>

						{!isCollapsed && (
							<div className="flex flex-col">
								<span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400/90 flex items-center gap-1.5">
									<span className="relative flex h-2 w-2">
										<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
										<span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
									</span>
									Medical ERP
								</span>
							</div>
						)}
					</Link>

					{/* Desktop collapse toggle button */}
					<div className="hidden md:flex items-center">
						<Tooltip
							title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
							placement="right"
						>
							<button
								type="button"
								onClick={() => setIsCollapsed((prev) => !prev)}
								className="flex items-center justify-center w-7 h-7 rounded-lg text-emerald-200/70 hover:text-white hover:bg-white/[0.08] border border-white/[0.06] transition-all"
								aria-label="Toggle Sidebar"
							>
								{isCollapsed ? (
									<HiChevronRight size={16} />
								) : (
									<HiChevronLeft size={16} />
								)}
							</button>
						</Tooltip>
					</div>

					{/* Mobile close button */}
					<button
						type="button"
						onClick={() => setIsMobileOpen(false)}
						className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors"
						aria-label="Close Sidebar"
					>
						<HiXMark size={20} />
					</button>
				</div>

				{/* 2. Top Login User Info & Circular Image Section */}
				{!isCollapsed ? (
					<div className="mx-3 mt-3 mb-2 p-3.5 rounded-2xl bg-gradient-to-b from-white/[0.08] via-white/[0.04] to-black/25 border border-white/[0.1] backdrop-blur-md shadow-xl flex flex-col items-center text-center relative overflow-hidden group hover:border-emerald-400/35 transition-all duration-300">
						{/* Ambient highlights inside user card */}
						<div className="pointer-events-none absolute -top-6 -right-6 w-20 h-20 bg-emerald-400/15 rounded-full blur-xl" />
						<div className="pointer-events-none absolute -bottom-6 -left-6 w-20 h-20 bg-teal-400/10 rounded-full blur-xl" />

						{/* Circular Image Container with Glowing Gradient Ring */}
						<div className="relative mb-2">
							<div className="w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-emerald-400 via-teal-300 to-[#9B468A] shadow-md ring-2 ring-emerald-400/30 group-hover:ring-emerald-400/70 transition-all duration-300 flex items-center justify-center">
								{/* Circular user avatar image with safe fallback */}
								<img
									src={userProfilePic || "/icons/admin.png"}
									alt={userName}
									className="w-full h-full rounded-full object-cover ring-1 ring-black/40"
									onError={(e) => {
										const target = e.target as HTMLImageElement;
										target.src = "/icons/admin.png";
									}}
								/>
							</div>

							{/* Pulsing online status indicator */}
							<span className="absolute bottom-0 right-0 flex h-4 w-4">
								<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
								<span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-[#09250f] shadow-md shadow-emerald-500/50" />
							</span>
						</div>

						{/* User Name */}
						<Link
							href="/profile"
							onClick={() => setIsMobileOpen(false)}
							className="font-bold text-[14px] text-white hover:text-emerald-300 transition-colors truncate max-w-[195px] tracking-wide mt-1 block"
							title={userName}
						>
							{userName}
						</Link>

						{/* Role ID / Office ID Badge (Matches ID 899934) */}
						<div className="flex items-center gap-1.5 mt-1">
							<span className="text-[11px] font-mono font-medium text-emerald-200/90 tracking-wider bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-emerald-500/25 shadow-inner select-all">
								ID {userId}
							</span>
						</div>

						{/* Role Badge */}
						<div className="mt-1.5 flex items-center justify-center">
							<span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-gradient-to-r from-emerald-500/20 to-teal-500/15 text-emerald-200 border border-emerald-400/30 shadow-sm">
								<RiShieldUserLine size={11} className="text-emerald-300" />
								{userRoleName}
							</span>
						</div>

						{/* Quick Profile Shortcuts on Card */}
						<div className="w-full mt-2.5 pt-2 border-t border-white/[0.08] flex items-center justify-center gap-2">
							<Link
								href="/profile"
								onClick={() => setIsMobileOpen(false)}
								className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium text-emerald-200/80 hover:text-white hover:bg-white/[0.08] transition-all"
							>
								<RiUser3Line size={13} />
								<span>Profile</span>
							</Link>
							<span className="text-white/20">•</span>
							<button
								type="button"
								onClick={() => logout()}
								className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium text-rose-300/80 hover:text-rose-200 hover:bg-rose-500/20 transition-all"
							>
								<RiLogoutBoxRLine size={13} />
								<span>Logout</span>
							</button>
						</div>
					</div>
				) : (
					/* Collapsed Mini-rail Circular Avatar */
					<div className="my-3 flex flex-col items-center">
						<Tooltip
							title={
								<div className="py-1 text-center">
									<p className="font-semibold text-xs text-white">{userName}</p>
									<p className="text-[11px] text-emerald-300 font-mono mt-0.5">
										ID {userId}
									</p>
									<p className="text-[10px] text-emerald-200/80 uppercase tracking-wider mt-0.5">
										{userRoleName}
									</p>
								</div>
							}
							placement="right"
							overlayInnerStyle={{
								backgroundColor: "#06230c",
								border: "1px solid rgba(16, 185, 129, 0.25)",
								borderRadius: "8px",
								boxShadow: "0 10px 25px -5px rgba(0,0,0,0.5)",
							}}
						>
							<Link
								href="/profile"
								className="relative block w-12 h-12 p-[2px] rounded-full bg-gradient-to-tr from-emerald-400 via-teal-300 to-[#9B468A] shadow-md ring-2 ring-emerald-400/30 hover:ring-emerald-400 transition-all"
							>
								<img
									src={userProfilePic || "/icons/admin.png"}
									alt={userName}
									className="w-full h-full rounded-full object-cover ring-1 ring-black/40"
									onError={(e) => {
										const target = e.target as HTMLImageElement;
										target.src = "/icons/admin.png";
									}}
								/>
								<span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#0a250f] shadow-sm" />
							</Link>
						</Tooltip>
					</div>
				)}

				{/* 3. Search Bar (Full mode only) */}
				{!isCollapsed && (
					<div className="px-3 pt-1 pb-1.5">
						<div className="relative flex items-center">
							<HiMagnifyingGlass
								size={16}
								className="absolute left-3 text-emerald-300/60 pointer-events-none"
							/>
							<input
								type="text"
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder="Quick search menus..."
								className="w-full pl-9 pr-8 py-1.5 text-xs rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder-emerald-100/40 focus:outline-none focus:border-emerald-400/50 focus:bg-white/[0.08] focus:ring-1 focus:ring-emerald-400/40 transition-all"
							/>
							{searchQuery && (
								<button
									type="button"
									onClick={() => setSearchQuery("")}
									className="absolute right-2.5 text-emerald-200/60 hover:text-white transition-colors"
								>
									<RiCloseLine size={16} />
								</button>
							)}
						</div>
					</div>
				)}

				{/* 4. Navigation Menu Items (Scrollable) */}
				<div className="flex-1 overflow-y-auto px-2.5 py-1.5 sidebar-scroll">
					{filteredSections.length === 0 ? (
						<div className="py-8 px-2 text-center text-emerald-200/60 text-xs">
							No menu items matching &quot;{searchQuery}&quot;
						</div>
					) : (
						filteredSections.map((section) => (
							<div key={section.id} className="mb-2.5">
								{/* Section Header */}
								{!isCollapsed ? (
									<div className="px-2.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300/60 select-none">
										{section.title}
									</div>
								) : (
									<div className="my-2 mx-2 border-t border-white/[0.08]" />
								)}

								{/* Section Items */}
								<nav>
									<ul className="space-y-0.5">
										{section.items.map((item, itemIdx) => (
											<SidebarPermission key={item.menu.name + itemIdx} tag={item.tag}>
												<li>
													<SidebarItem
														menu={item.menu}
														user={user}
														isCollapsed={isCollapsed}
														searchQuery={searchQuery}
														onNavigate={() => setIsMobileOpen(false)}
													/>
												</li>
											</SidebarPermission>
										))}
									</ul>
								</nav>
							</div>
						))
					)}
				</div>

				{/* 5. Bottom Utility Footer */}
				<div className="border-t border-white/[0.08] p-2 bg-black/25">
					<div
						className={`flex items-center ${
							isCollapsed ? "justify-center" : "justify-between px-2"
						}`}
					>
						{!isCollapsed ? (
							<>
								{/* Cloud status indicator */}
								<div className="flex items-center gap-2">
									<span className="relative flex h-2 w-2">
										<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
										<span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
									</span>
									<span className="text-[11px] font-medium text-emerald-300/70 select-none">
										LifeSpring Cloud
									</span>
								</div>

								{/* Quick logout button */}
								<Tooltip title="Logout" placement="top">
									<button
										type="button"
										onClick={() => logout()}
										className="p-1.5 rounded-lg text-rose-300/70 hover:text-rose-200 hover:bg-rose-500/20 transition-colors"
										aria-label="Logout"
									>
										<RiLogoutBoxRLine size={15} />
									</button>
								</Tooltip>
							</>
						) : (
							<Tooltip title="Logout" placement="right">
								<button
									type="button"
									onClick={() => logout()}
									className="p-2 rounded-lg text-rose-300/80 hover:text-rose-200 hover:bg-rose-500/20 transition-colors"
									aria-label="Logout"
								>
									<RiLogoutBoxRLine size={18} />
								</button>
							</Tooltip>
						)}
					</div>

					{/* Version label */}
					{!isCollapsed && (
						<div className="mt-1 text-center text-[10px] font-medium text-emerald-300/35 select-none">
							v2.4 • System Active
						</div>
					)}
				</div>
			</aside>
		</>
	);
};

export default Sidebar;
