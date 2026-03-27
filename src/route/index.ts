import express from "express";
import { authRoutes } from "../app/modules/authentication/user/user.route";
import { listingAlertRoutes } from "../app/modules/listingAlert/listingAlert.route";
import { exclusiveListingRoutes } from "../app/modules/exclusiveListing/exclusiveListing.route";
import { realEstateGuideRoutes } from "../app/modules/realEstateGuide/realEstateGuide.route";

const router = express.Router();

const moduleRoutes = [
  { path: "/auth", route: authRoutes },
  { path: "/listing-alerts", route: listingAlertRoutes },
  { path: "/exclusive-listings", route: exclusiveListingRoutes },
  { path: "/real-estate-guides", route: realEstateGuideRoutes },
];

moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;
