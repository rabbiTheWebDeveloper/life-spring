"use client";

import RolePermissionChecker from "@/app/components/rolepermission/HandleRolePermission";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { HiChevronDown } from "react-icons/hi2";
import { Tooltip } from "antd";

export interface MenuItem {
	name: string;
	link?: string;
	logo?: string;
	icon?: React.ReactNode;
	counter?: number;
	children?: Array<{
		name: string;
		link: string;
		logo?: string;
		tag?: string;
		action?: string;
		counter?: number;
	}>;
	tag?: string;
	action?: string;
	isOnlyForAdmin?: boolean;
}

interface SidebarItemProps {
	menu: MenuItem;
	user?: any;
	isCollapsed?: boolean;
	onNavigate?: () => void;
	searchQuery?: string;
}

export default function SidebarItem({
	menu,
	user,
	isCollapsed = false,
	onNavigate,
	searchQuery = "",
}: SidebarItemProps) {
	const pathname = usePathname();
	const router = useRouter();
	const normalize = (url?: string) => url?.split("?")[0] || "";

	const isChildActive = useMemo(() => {
		if (!menu?.children?.length || !pathname) return false;
		return menu.children.some((child) => {
			const childPath = normalize(child.link);
			return childPath && pathname.startsWith(childPath);
		});
	}, [menu?.children, pathname]);

	const isCurrentActive = useMemo(() => {
		if (!pathname || !menu?.link) return false;
		const menuPath = normalize(menu.link);
		if (menuPath === "/dashboard") {
			return pathname === "/dashboard" || pathname === "/";
		}
		return pathname.startsWith(menuPath);
	}, [menu?.link, pathname]);

	const isActive = isCurrentActive || isChildActive;

	const [isExpanded, setIsExpanded] = useState<boolean>(() => isChildActive);

	// If child route becomes active or search matches children, auto-expand
	useEffect(() => {
		if (isChildActive) {
			setIsExpanded(true);
		}
	}, [isChildActive]);

	useEffect(() => {
		if (searchQuery.trim().length > 0 && menu?.children?.length) {
			const query = searchQuery.toLowerCase();
			const hasChildMatch = menu.children.some((c) =>
				c.name.toLowerCase().includes(query)
			);
			if (hasChildMatch) {
				setIsExpanded(true);
			}
		}
	}, [searchQuery, menu?.children]);

	const counter = menu?.counter || 0;
	const hasChildren = Boolean(menu?.children && menu.children.length > 0);

	const handleParentClick = (e: React.MouseEvent) => {
		if (hasChildren) {
			e.preventDefault();
			setIsExpanded((prev) => !prev);
		} else if (menu?.link) {
			router.push(menu.link);
			if (onNavigate) onNavigate();
		}
	};

	// Collapsed Mini-rail Item
	if (isCollapsed) {
		const itemContent = (
			<button
				type="button"
				onClick={handleParentClick}
				className={`relative group w-11 h-11 mx-auto my-1 flex items-center justify-center rounded-xl transition-all duration-200 ${
					isActive
						? "bg-emerald-500/25 text-white shadow-md shadow-emerald-950/40 ring-1 ring-emerald-400/40"
						: "text-emerald-100/70 hover:text-white hover:bg-white/[0.08]"
				}`}
			>
				{isActive && (
					<span className="absolute left-0 top-2 bottom-2 w-1 bg-emerald-400 rounded-r-full shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
				)}

				<span className="text-lg transition-transform duration-200 group-hover:scale-110">
					{menu?.icon}
				</span>

				{counter > 0 && (
					<span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-[#0B2E13] animate-pulse">
						{counter > 99 ? "99+" : counter}
					</span>
				)}
			</button>
		);

		return (
			<Tooltip
				title={
					<div className="py-0.5">
						<p className="font-semibold text-xs text-white">{menu.name}</p>
						{hasChildren && (
							<p className="text-[10px] text-emerald-300 mt-0.5">
								{menu.children?.length} sub-items
							</p>
						)}
					</div>
				}
				placement="right"
				overlayInnerStyle={{
					backgroundColor: "#06230c",
					border: "1px solid rgba(16, 185, 129, 0.2)",
					borderRadius: "8px",
					boxShadow: "0 10px 25px -5px rgba(0,0,0,0.5)",
				}}
			>
				<div>{itemContent}</div>
			</Tooltip>
		);
	}

	// Full-Width Item
	return (
		<div className="w-full my-0.5">
			<div
				onClick={handleParentClick}
				role="button"
				tabIndex={0}
				className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer text-xs font-medium transition-all duration-200 select-none ${
					isActive
						? "bg-gradient-to-r from-emerald-500/25 via-emerald-500/15 to-transparent text-white shadow-sm ring-1 ring-emerald-400/20"
						: "text-emerald-100/75 hover:text-white hover:bg-white/[0.07]"
				}`}
			>
				{/* Active indicator bar */}
				{isActive && (
					<span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-emerald-400 rounded-r-full shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
				)}

				{/* Icon badge */}
				{menu?.icon && (
					<span
						className={`flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200 ${
							isActive
								? "bg-emerald-500/25 text-emerald-300 shadow-sm shadow-emerald-950/20 ring-1 ring-emerald-400/30"
								: "text-emerald-200/70 group-hover:text-emerald-200 group-hover:bg-white/[0.06]"
						}`}
					>
						{menu.icon}
					</span>
				)}

				{/* Title */}
				<span className="truncate tracking-wide text-[13px] font-medium flex-1">
					{menu.name}
				</span>

				{/* Counter badge */}
				{counter > 0 && !isExpanded && (
					<span className="ml-auto inline-flex items-center justify-center px-2 py-0.5 text-[11px] font-bold rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-sm shadow-rose-950/40 animate-pulse">
						{counter > 99 ? "99+" : counter}
					</span>
				)}

				{/* Submenu chevron */}
				{hasChildren && (
					<span className="ml-auto text-emerald-200/60 group-hover:text-emerald-200 transition-colors">
						<HiChevronDown
							size={16}
							className={`transition-transform duration-200 ${
								isExpanded ? "rotate-180 text-emerald-300" : ""
							}`}
						/>
					</span>
				)}
			</div>

			{/* Submenu items list */}
			{hasChildren && isExpanded && menu.children && (
				<div className="relative mt-1 ml-4 pl-3.5 border-l-2 border-emerald-500/20 space-y-1 py-0.5 transition-all duration-200">
					{menu.children.map((child, index) => {
						const isChildRouteActive = pathname.startsWith(normalize(child.link));
						const hasPermission = Boolean(child?.tag && child?.action);

						const linkElement = (
							<Link
								key={child.link || index}
								href={child.link}
								onClick={() => {
									if (onNavigate) onNavigate();
								}}
								className={`group flex items-center justify-between px-3 py-2 rounded-lg text-xs font-normal transition-all duration-200 ${
									isChildRouteActive
										? "bg-emerald-500/20 text-white font-medium ring-1 ring-emerald-400/25 shadow-sm"
										: "text-emerald-100/70 hover:text-white hover:bg-white/[0.06]"
								}`}
							>
								<div className="flex items-center gap-2.5 truncate">
									{/* Subtle bullet indicator */}
									<span
										className={`w-1.5 h-1.5 rounded-full transition-all duration-200 ${
											isChildRouteActive
												? "bg-emerald-400 scale-125 shadow-[0_0_6px_rgba(52,211,153,0.8)]"
												: "bg-emerald-300/30 group-hover:bg-emerald-300/70 group-hover:scale-110"
										}`}
									/>
									<span className="truncate text-[12px]">{child.name}</span>
								</div>

								{Boolean(child.counter && child.counter > 0) && (
									<span className="ml-2 px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-500/30 text-emerald-200">
										{child.counter}
									</span>
								)}
							</Link>
						);

						return (
							<div key={child.link || index}>
								{hasPermission ? (
									<RolePermissionChecker tag={child.tag!} name={child.action!}>
										{linkElement}
									</RolePermissionChecker>
								) : (
									linkElement
								)}
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
