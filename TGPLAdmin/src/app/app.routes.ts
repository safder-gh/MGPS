import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout/main-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard/dashboard.component';
import { LoginComponent } from './features/account/login/login.component';
import { ForgetpasswordComponent } from './features/account/forgotpassword/forgotpassword.component';
import { authGuard } from './core/guards/auth.guard';
import { UserListComponent } from './features/users/user-list/user-list.component';
import { RolesListComponent } from './features/roles/roles-list/roles-list.component';
import { BranchesListComponent } from './features/branches/branches-list/branches-list.component';
import { RoutesListComponent } from './features/routes/routes-list/routes-list.component';
import { PagenotfoundComponent } from './core/shared/pagenotfound/pagenotfound.component';
import { HolidayCalendarComponent } from './features/holiday-calendar/holiday-calender/holiday-calendar.component';
import { OldcarsComponent } from './features/Car/oldcars/oldcars.component';
import { NewcarsComponent } from './features/Car/newcars/newcars.component';
import { VehicleModelsListComponent } from './features/VehicleModel/VehicleModels-list/VehicleModels-list.component';
import { PromotionsListComponent } from './features/Promotion/Promotions-list/Promotions-list.component';
import { PartListComponent } from './features/Part/Part-list/Part-list.component';
import { WorkshopServicesListComponent } from './features/WorkshopService/WorkshopServices-list/WorkshopServices-list.component';
import { ServiceAppointmentRequestsListComponent } from './features/ServiceAppointmentRequest/ServiceAppointmentRequests-list/ServiceAppointmentRequests-list.component';
import { EnquirysListComponent } from './features/Enquiry/Enquirys-list/Enquirys-list.component';
import { ComplaintsListComponent } from './features/Complaint/Complaints-list/Complaints-list.component';
import { PasswordChangeComponent } from './features/account/passwordchange/passwordchange.component';
import { UnauthorizedComponent } from './core/shared/unauthorized/unauthorized.component';
import { WorkshoServiceCategorysListComponent } from './features/WorkshoServiceCategory/WorkshoServiceCategorys-list/WorkshoServiceCategorys-list.component';
import { TransactionsComponent } from './features/reports/transactions/transactions.component';
import { StaticPageComponent } from './features/static-page/static-page.component';
import { MasterComponent } from './features/master/master.component';
import { StaticContentsListComponent } from './features/StaticContent/StaticContents-list/StaticContents-list.component';
import { BikesComponent } from './features/Car/bikes/bikes.component';
import { ComplaintCategoriesListComponent } from './features/ComplaintCategory/ComplaintCategories-list/ComplaintCategories-list.component';
import { PointBalanceComponent } from './features/reports/point-balance/point-balance.component';
import { PointEnquiryFormComponent } from './features/Points/PointsEnquiry/Point-Enquiry.component';
import { PointRedeemFormComponent } from './features/Points/PointsRedeem/Point-Redeem.component';
import { CustomerListComponent } from './features/customers/customer-list/customer-list.component';
import { NotoficationsFormComponent } from './features/Notifications/Notifications.component';
import { DashboardCoverListComponent } from './features/DashboardCover/DashboardCovers-list/DashboardCover-list.component';
import { loyaltygroupsListComponent } from './features/loyaltygroup/loyaltygroups-list/loyaltygroups-list.component';
import { BulkPointEarningFormComponent } from './features/Points/BulkPointsEarning/BulkPoint-Earning.component';
import { BulkPointRedeemFormComponent } from './features/Points/BulkPointsRedeem/BulkPoint-Redeem.component';
import { FAQssListComponent } from './features/FAQs/faqss-list/faqs-list.component';
import { BusinesssListComponent } from './features/Business/Businesss-list/Businesss-list.component';
import { ActivitysListComponent } from './features/Activity/Activitys-list/Activitys-list.component';
import { CitysListComponent } from './features/City/Citys-list/Citys-list.component';
import { BusinessLocationsListComponent } from './features/BusinessLocation/BusinessLocations-list/BusinessLocations-list.component';
import { membershipsListComponent } from './features/membership/memberships-list/memberships-list.component';
import {BusinessCategorysListComponent} from './features/BusinessCategory/BusinessCategorys-list/BusinessCategorys-list.component';
import {ManufacturersListComponent} from './features/Manufacturer/Manufacturers-list/Manufacturers-list.component';
import {PointsSlabMastersListComponent} from './features/PointsSlabMaster/PointsSlabMasters-list/PointsSlabMasters-list.component';
import {PointsSlabDetailsListComponent} from './features/PointsSlabDetail/PointsSlabDetails-list/PointsSlabDetails-list.component';
import { TaxSlabsListComponent } from './features/TaxSlab/TaxSlabs-list/TaxSlabs-list.component';
import {ChargessListComponent} from './features/Charges/Chargess-list/Chargess-list.component';
import {ChargesActivitysListComponent} from './features/ChargesActivity/ChargesActivitys-list/ChargesActivitys-list.component';
import {ChargesActivitySlabsListComponent} from './features/ChargesActivitySlab/ChargesActivitySlabs-list/ChargesActivitySlabs-list.component';
import { PointDistributionsListComponent } from './features/PointDistribution/PointDistributions-list/PointDistributions-list.component';
import { FeedBacksListComponent } from './features/FeedBack/FeedBacks-list/FeedBacks-list.component';
import { EnquiryTypesListComponent } from './features/EnquiryType/EnquiryTypes-list/EnquiryTypes-list.component';
import { EmailMatrixComponent } from './features/email-matrix/email-matrix/email-matrix.component';
import { BusnissListComponent } from './features/Busnis/Busniss-list/Busniss-list.component';
export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'users-list', component: UserListComponent },
      { path: 'roles-list', component: RolesListComponent },
      { path: 'branches-list', component: BranchesListComponent },
      { path: 'routes-list', component: RoutesListComponent },
      { path: 'holiday-calendar', component: HolidayCalendarComponent },
      { path: 'usedcars', component: OldcarsComponent },
      { path: 'newcars', component: NewcarsComponent },
      { path: 'bikes', component: BikesComponent },
      { path: 'vehiclemodels', component: VehicleModelsListComponent },
      { path: 'promotions', component: PromotionsListComponent },
      { path: 'parts', component: PartListComponent },
      { path: 'services', component: WorkshopServicesListComponent },
      {
        path: 'servicecategory',
        component: WorkshoServiceCategorysListComponent,
      },
      { path: 'enquries', component: EnquirysListComponent },
      { path: 'complaints', component: ComplaintsListComponent },
      {
        path: 'complaintscategory',
        component: ComplaintCategoriesListComponent,
      },
      { path: 'passwordchange', component: PasswordChangeComponent },
      { path: 'transactions', component: TransactionsComponent },
      { path: 'point-balance', component: PointBalanceComponent },
      { path: 'pointsenquiry', component: PointEnquiryFormComponent },
      { path: 'bulkpointsearning', component: BulkPointEarningFormComponent },
      { path: 'bulkpointsredeem', component: BulkPointRedeemFormComponent },
      { path: 'pointsredeem', component: PointRedeemFormComponent },
      { path: 'customers', component: CustomerListComponent },
      { path: 'notifications', component: NotoficationsFormComponent },
      { path: 'dashboard-cover', component: DashboardCoverListComponent },
      { path: 'loyaltygroups', component: loyaltygroupsListComponent },
      { path: 'faq-list', component: FAQssListComponent },

      {
        path: 'appointments',
        component: ServiceAppointmentRequestsListComponent,
      },
      {
        path: 'static-content',
        component: StaticContentsListComponent,
      },
      {
        path: 'businesses',
        component: BusinesssListComponent,
      },
      {
        path: 'activities',
        component: ActivitysListComponent,
      },
      {
        path: 'cities',
        component: CitysListComponent,
      },
      {
        path: 'business-locations',
        component: BusinessLocationsListComponent,
      },
      {
        path: 'membership',
        component: membershipsListComponent,
      },
        {
        path: 'business-categories',
        component: BusinessCategorysListComponent,
      },
      {
        path: 'manufacturers',
        component: ManufacturersListComponent,
      },
       {
        path: 'points-slab-masters',
        component: PointsSlabMastersListComponent,
      },
       {
        path: 'points-slab-details',
        component: PointsSlabDetailsListComponent,
      },
       {
        path: 'tax-slabs',
        component: TaxSlabsListComponent,
      },
       {
        path: 'charges',
        component: ChargessListComponent,
      },
       {
        path: 'charges-activities',
        component: ChargesActivitysListComponent,
      },
      {
        path: 'chargesactivityslabs',
        component: ChargesActivitySlabsListComponent,
      },
      {
        path: 'point-distribution',
        component: PointDistributionsListComponent,
      },
      {
        path: 'feed-back',
        component: FeedBacksListComponent,
      },
          { path: 'email-matrix', component: EmailMatrixComponent },
           { path: 'enquirytypes', component: EnquiryTypesListComponent },
                     { path: 'busnis', component: BusnissListComponent },
      

      // default
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  {
    path: '',
    component: MasterComponent,
    children: [
      { path: 'login', component: LoginComponent, data: { layout: false } },
      {
        path: 'forgetpassword',
        component: ForgetpasswordComponent,
        data: { layout: false },
      },
      {
        path: 'unauthorized',
        component: UnauthorizedComponent,
        data: { layout: false },
      },
      {
        path: 'page-not-found',
        component: PagenotfoundComponent,
        data: { layout: false },
      },
      { path: ':slug', component: StaticPageComponent, data: { layout: true } },
      { path: '**', redirectTo: 'page-not-found' },
    ],
  },
];
