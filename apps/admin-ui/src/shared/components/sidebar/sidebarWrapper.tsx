"use client";

import useAdmin from "@/hooks/useAdmin";
import useSideBar from "@/hooks/useSideBar";
import { usePathname } from "next/navigation";
import React, { useEffect } from "react";
import Box from "../box";
import { SideBar } from "./sidebarStyles";
import Link from "next/link";
import Logo from "@/app/assets/svgs/logo";
import SideBarItem from "./sidebarItem";
import Home from "@/app/assets/icons/home";
import SideBarMenu from "./sidebarMenu";
import {
  BellPlus,
  BellRing,
  FileClock,
  ListOrdered,
  LogOut,
  PackageSearch,
  PencilRuler,
  Settings,
  Store,
  Users,
} from "lucide-react";
import Payment from "@/app/assets/icons/payment";

const SidebarWrapper = () => {
  const { activeSidebar, setActiveSidebar } = useSideBar();
  const pathName = usePathname();
  const { admin } = useAdmin();

  useEffect(() => {
    setActiveSidebar(pathName);
  }, [pathName, setActiveSidebar])

  const getIconColor = (route: string) =>
    activeSidebar === route ? "#0085ff" : "#969696";

  return (
    <Box
      css={{
        height: "100vh",
        zIndex: 202,
        position: "sticky",
        padding: "8px",
        top: "0",
        overflowY: "scroll",
        scrollbarWidth: "none",
      }}
      className="sidebar-wrapper"
    >
      <SideBar.Header>
        <Link href={"/"} className="flex justify-center text-center gap-2">
          <Logo />
          <Box>
            <h3 className="text-xl font-medium text-[#ecedee]">
              {admin?.name}
            </h3>
            <h5 className="font-medium pl-2 text-xs text-[#ecedeecf] whitespace-normal">
              {admin?.email}
            </h5>
          </Box>
        </Link>
      </SideBar.Header>

      <div className="block my-3 h-full">
        <SideBar.Body className="body sidebar">
          <SideBarItem
            title="Dashboard"
            icon={<Home fill={getIconColor("/dashboard")} />}
            isActive={activeSidebar === "/dashboard"}
            href="/dashboard"
          />
          <div className="mt-2 block">
            <SideBarMenu title="Main Menu">
              <SideBarItem
                isActive={activeSidebar === "/dashboard/orders"}
                title="Orders"
                href="/dashboard/orders"
                icon={
                  <ListOrdered
                    size={26}
                    color={getIconColor("/dashboard/orders")}
                  />
                }
              />
              <SideBarItem
                isActive={activeSidebar === "/dashboard/payments"}
                title="Payments"
                href="/dashboard/payments"
                icon={<Payment fill={getIconColor("/dashboard/payments")} />}
              />
              <SideBarItem
                isActive={activeSidebar === "/dashboard/products"}
                title="Products"
                href="/dashboard/products"
                icon={
                  <PackageSearch
                    size={22}
                    color={getIconColor("/dashboard/products")}
                  />
                }
              />
              <SideBarItem
                isActive={activeSidebar === "/dashboard/events"}
                title="Events"
                href="/dashboard/events"
                icon={
                  <BellPlus
                    size={22}
                    color={getIconColor("/dashboard/events")}
                  />
                }
              />
              <SideBarItem
                isActive={activeSidebar === "/dashboard/sellers"}
                title="Sellers"
                href="/dashboard/sellers"
                icon={
                  <Store size={22} color={getIconColor("/dashboard/sellers")} />
                }
              />
              <SideBarItem
                isActive={activeSidebar === "/dashboard/users"}
                title="Users"
                href="/dashboard/users"
                icon={
                  <Users size={22} color={getIconColor("/dashboard/users")} />
                }
              />
            </SideBarMenu>
            <SideBarMenu title="Controllers">
              <SideBarItem
                isActive={activeSidebar === "/dashboard/loggers"}
                title="Loggers"
                href="/dashboard/loggers"
                icon={
                  <FileClock
                    size={22}
                    color={getIconColor("/dashboard/loggers")}
                  />
                }
              />
              <SideBarItem
                isActive={activeSidebar === "/dashboard/management"}
                title="Management"
                href="/dashboard/management"
                icon={
                  <Settings
                    size={22}
                    color={getIconColor("/dashboard/management")}
                  />
                }
              />
              <SideBarItem
                isActive={activeSidebar === "/dashboard/notifications"}
                title="Notifications"
                href="/dashboard/notifications"
                icon={
                  <BellRing
                    size={22}
                    color={getIconColor("/dashboard/notifications")}
                  />
                }
              />
            </SideBarMenu>
            <SideBarMenu title="Customization">
              <SideBarItem
                isActive={activeSidebar === "/dashboard/customization"}
                title="Customization"
                href="/dashboard/customization"
                icon={
                  <PencilRuler
                    size={22}
                    color={getIconColor("/dashboard/customization")}
                  />
                }
              />
            </SideBarMenu>
            <SideBarMenu title="Extras">
              <SideBarItem
                isActive={activeSidebar === "/logout"}
                title="Logout"
                href="/"
                icon={
                  <LogOut
                    size={20}
                    color={getIconColor("/logout")}
                  />
                }
              />
            </SideBarMenu>
          </div>
        </SideBar.Body>
      </div>
    </Box>
  );
};

export default SidebarWrapper;
