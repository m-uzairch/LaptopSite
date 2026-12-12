import { Coupon } from "@/types";

export const SEED_COUPONS: Coupon[] = [
  {
    id: "coup_welcome10",
    code: "WELCOME10",
    type: "percentage",
    value: 10,
    minOrder: 0,
    expiryDate: "2027-12-31",
    isActive: true,
  },
  {
    id: "coup_setup500",
    code: "SETUP500",
    type: "fixed",
    value: 500,
    minOrder: 4000,
    expiryDate: "2027-12-31",
    isActive: true,
  },
  {
    id: "coup_dev15",
    code: "DEV15",
    type: "percentage",
    value: 15,
    minOrder: 10000,
    expiryDate: "2027-12-31",
    isActive: true,
  },
];

