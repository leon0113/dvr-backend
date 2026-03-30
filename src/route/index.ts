import express from "express";
import { authRoutes } from "../app/modules/authentication/user/user.route";
import { listingAlertRoutes } from "../app/modules/listingAlert/listingAlert.route";
import { exclusiveListingRoutes } from "../app/modules/exclusiveListing/exclusiveListing.route";
import { realEstateGuideRoutes } from "../app/modules/realEstateGuide/realEstateGuide.route";
import { newsletterRoutes } from "../app/modules/newsletter/newsletter.route";
import { contactMessageRoutes } from "../app/modules/contactMessage/contactMessage.route";
import { siteSettingsRoutes } from "../app/modules/siteSettings/siteSettings.route";
import { propertiesRoutes } from "../app/modules/properties/properties.route";
import { propertyInquiryRoutes } from "../app/modules/propertyInquiry/propertyInquiry.route";

const router = express.Router();

const moduleRoutes = [
  { path: "/auth",              route: authRoutes },
  { path: "/listing-alerts",    route: listingAlertRoutes },
  { path: "/exclusive-listings", route: exclusiveListingRoutes },
  { path: "/real-estate-guides", route: realEstateGuideRoutes },
  { path: "/newsletters",       route: newsletterRoutes },
  { path: "/contact-messages",  route: contactMessageRoutes },
  { path: "/site-settings",     route: siteSettingsRoutes },
  { path: "/properties",        route: propertiesRoutes },
  { path: "/property-inquiries", route: propertyInquiryRoutes },
];

moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;
