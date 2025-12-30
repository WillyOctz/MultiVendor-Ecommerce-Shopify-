"use client";

import { activeSideBarItem } from "@/configs/constants";
import { useAtom } from "jotai";

const useSideBar = () => {
    const [activeSidebar, setActiveSidebar] = useAtom(activeSideBarItem);
    return { activeSidebar, setActiveSidebar };
};

export default useSideBar;