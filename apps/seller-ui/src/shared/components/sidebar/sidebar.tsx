"use client";
import useSeller from "@/hooks/useSeller";
import useSideBar from "@/hooks/useSidebar";
import { usePathname } from "next/navigation";
import React, { useEffect } from "react";
import Box from "../box";
import { SideBar } from "./sidebar.styles";
import Link from "next/link";
import Logo from "../../../assets/images/logo-sidebar.png";
import SideBarItem from "./sidebar.item";
import Home from "@/assets/icons/home";
import SideBarMenu from "./sidebar.menu";
import { BellPlus, BellRing, CalendarPlus, ListOrdered, LogOut, Mail, PackageSearch, Settings, SquarePlus, TicketPercent } from "lucide-react";
import Payment from "@/assets/icons/payment";

const SideBarWrapper = () => {
  const { activeSidebar, setActiveSidebar } = useSideBar();
  const pathName = usePathname();
  const { seller } = useSeller();

  useEffect(() => {
    setActiveSidebar(pathName);
  }, [pathName, setActiveSidebar]);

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
        <Box>
          <Link href={"/"} className="flex justify-center text-center gap-2">
            <img src={Logo.src} />
            <Box>
              <h3 className="text-xl font-medium text-[#ecedee]">
                {seller?.shop?.name}
              </h3>
              <h5 className="font-medium text-xs text-[#ecedeecf] whitespace-nowrap overflow-hidden text-ellipsis max-w-[170px] mt-1">
                {seller?.shop?.address}
              </h5>
            </Box>
          </Link>
        </Box>
      </SideBar.Header>
      <div className="block my-3 h-full">
        <SideBar.Body className="body-sidebar">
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
                  <ListOrdered size={25} color={getIconColor("/dashboard/orders")} />
                }
              />
              <SideBarItem 
                isActive={activeSidebar === "/dashboard/payments"}
                title="Payments"
                href="/dashboard/payments"
                icon={<Payment fill={getIconColor("/dashboard/payments")}/>}
              />
            </SideBarMenu>
            <SideBarMenu title="Products">
                <SideBarItem
                    isActive={activeSidebar === "/dashboard/create-product"}
                    title="Create Product"
                    href="/dashboard/create-product"
                    icon={
                        <SquarePlus size={24} color={getIconColor("/dashboard/create-product")}/>
                    }
                />
                <SideBarItem
                    isActive={activeSidebar === "/dashboard/all-products"}
                    title="All Products"
                    href="/dashboard/all-products"
                    icon={
                        <PackageSearch size={24} color={getIconColor("/dashboard/all-products")}/>
                    }
                />
            </SideBarMenu>
            <SideBarMenu title="Events">
                <SideBarItem
                    isActive={activeSidebar === "/dashboard/create-event"}
                    title="Create Event"
                    href="/dashboard/create-event"
                    icon={
                        <CalendarPlus size={24} color={getIconColor("/dashboard/create-event")}/>
                    }
                />
                <SideBarItem
                    isActive={activeSidebar === "/dashboard/all-events"}
                    title="All Events"
                    href="/dashboard/all-events"
                    icon={
                        <BellPlus size={24} color={getIconColor("/dashboard/all-events")}/>
                    }
                />
            </SideBarMenu>
            <SideBarMenu title="Controllers">
                <SideBarItem
                    isActive={activeSidebar === "/dashboard/inbox"}
                    title="Inbox"
                    href="/dashboard/inbox"
                    icon={
                        <Mail size={24} color={getIconColor("/dashboard/inbox")}/>
                    }
                />
                <SideBarItem
                    isActive={activeSidebar === "/dashboard/settings"}
                    title="Settings"
                    href="/dashboard/settings"
                    icon={
                        <Settings size={24} color={getIconColor("/dashboard/settings")}/>
                    }
                />
                <SideBarItem
                    isActive={activeSidebar === "/dashboard/notifications"}
                    title="Notifications"
                    href="/dashboard/notifications"
                    icon={
                        <BellRing size={24} color={getIconColor("/dashboard/notifications")}/>
                    }
                />
            </SideBarMenu>
            <SideBarMenu title="Extras">
                <SideBarItem
                    isActive={activeSidebar === "/dashboard/discount-codes"}
                    title="Discount Codes"
                    href="/dashboard/discount-codes"
                    icon={
                        <TicketPercent size={24} color={getIconColor("/dashboard/discount-codes")}/>
                    }
                />
                <SideBarItem
                    isActive={activeSidebar === "/logout"}
                    title="Logout"
                    href="/"
                    icon={
                        <LogOut size={24} color={getIconColor("/logout")}/>
                    }
                />
            </SideBarMenu>
          </div>
        </SideBar.Body>
      </div>
    </Box>
  );
};

export default SideBarWrapper;
