
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum Role {
    Admin = "Admin",
    Client = "Client",
    Lender = "Lender",
    Agent = "Agent",
    Contractor = "Contractor",
    Inspector = "Inspector"
}

export enum PropertyType {
    SingleFamily = "SingleFamily",
    Condo = "Condo",
    TownHouse = "TownHouse",
    MultiFamily = "MultiFamily",
    LotLand = "LotLand",
    Other = "Other"
}

export enum VerificationStatus {
    Pending = "Pending",
    Review = "Review",
    Approved = "Approved",
    Rejected = "Rejected"
}

export enum LicenseStatus {
    Pending = "Pending",
    UnderReview = "UnderReview",
    Verified = "Verified",
    Rejected = "Rejected"
}

export interface CreateUserInput {
    email: string;
    password: string;
    firstName: string;
    lastName?: Nullable<string>;
}

export interface SignInInput {
    email: string;
    password: string;
}

export interface VerifyOtpInput {
    email: string;
    otp: string;
}

export interface GoogleSignInInput {
    token: string;
}

export interface AppleSignInInput {
    identityToken: string;
}

export interface ResetPasswordInput {
    resetToken: string;
    newPassword: string;
}

export interface SendPhoneOtpInput {
    userId: string;
    phone: string;
}

export interface VerifyPhoneOtpInput {
    userId: string;
    otp: string;
}

export interface SetPasswordInput {
    password: string;
}

export interface UpdatePasswordInput {
    oldPassword: string;
    newPassword: string;
}

export interface InspectionSectionInput {
    name: string;
    status: string;
    notes?: Nullable<string>;
    photos?: Nullable<Nullable<string>[]>;
}

export interface InspectionDocumentInput {
    url: string;
    publicId: string;
}

export interface InspectionFindingInput {
    id: string;
    title: string;
    severity: string;
    trade?: Nullable<string>;
    notes?: Nullable<string>;
    photoUrls?: Nullable<Nullable<string>[]>;
    selectedForRepair: boolean;
    source?: Nullable<string>;
}

export interface CreateInspectionInput {
    propertyId: string;
    sections: InspectionSectionInput[];
    inspectionNotes?: Nullable<string>;
    inspectionDocuments?: Nullable<Nullable<InspectionDocumentInput>[]>;
}

export interface ScheduleInspectionInput {
    propertyId: string;
    inspectorId: string;
    date: Date;
    time: string;
    estimatedPrice?: Nullable<number>;
    contactNote?: Nullable<string>;
}

export interface UploadInspectionReportInput {
    inspectionId?: Nullable<string>;
    propertyId: string;
    sections: InspectionSectionInput[];
    inspectionNotes?: Nullable<string>;
    inspectionDocuments?: Nullable<Nullable<InspectionDocumentInput>[]>;
}

export interface SubmitBidInput {
    quoteRequestId: string;
    amount: number;
    earliestAvailability?: Nullable<Date>;
    notes?: Nullable<string>;
    documents?: Nullable<Nullable<{ url: string; publicId: string }>[]>;
}

export interface RequestRepairAppointmentInput {
    repairRequestId: string;
    date: Date;
    time: string;
    note?: Nullable<string>;
}

export interface RentalHistoryInput {
    address?: Nullable<string>;
    landlordName?: Nullable<string>;
    landlordPhone?: Nullable<string>;
    lengthOfStay?: Nullable<string>;
    reasonOfLeaving?: Nullable<string>;
}

export interface UpdateRenterProfileInput {
    employmentStatus?: Nullable<string>;
    employerName?: Nullable<string>;
    jobTitle?: Nullable<string>;
    monthlyIncome?: Nullable<number>;
    employmentLengthYears?: Nullable<number>;
    currentAddress?: Nullable<string>;
    rentalHistories?: Nullable<Nullable<RentalHistoryInput>[]>;
    document_proofOfIdentity?: Nullable<RenterDocumentInput>;
    document_bankStatement?: Nullable<RenterDocumentInput>;
    document_proofOfIncome?: Nullable<RenterDocumentInput>;
}

export interface RenterDocumentInput {
    url: string;
    publicId: string;
}

export interface PropertyCoordinatesInput {
    lat?: Nullable<number>;
    lng?: Nullable<number>;
}

export interface PropertyAddressInput {
    streetAddress?: Nullable<string>;
    city?: Nullable<string>;
    state?: Nullable<string>;
    zipCode?: Nullable<string>;
    coordinates?: Nullable<PropertyCoordinatesInput>;
}

export interface PropertyPhotoInput {
    url?: Nullable<string>;
    caption?: Nullable<string>;
}

export interface CreatePropertyInput {
    title: string;
    description?: Nullable<string>;
    phoneNo?: Nullable<string>;
    price?: Nullable<number>;
    address?: Nullable<PropertyAddressInput>;
    noOfRooms?: Nullable<number>;
    noOfBedrooms?: Nullable<number>;
    noOfFullBathRooms?: Nullable<number>;
    noOf12BathRooms?: Nullable<number>;
    livingArea?: Nullable<number>;
    basementArea?: Nullable<number>;
    garageSpaces?: Nullable<number>;
    lotSizeAcres?: Nullable<number>;
    yearBuilt?: Nullable<number>;
    hoaDuesPerMonth?: Nullable<number>;
    stories?: Nullable<number>;
    propertyType?: Nullable<string>;
    coolingType?: Nullable<Nullable<string>[]>;
    heatingType?: Nullable<Nullable<string>[]>;
    heatingFuelType?: Nullable<Nullable<string>[]>;
    roofType?: Nullable<Nullable<string>[]>;
    viewType?: Nullable<Nullable<string>[]>;
    parkingType?: Nullable<Nullable<string>[]>;
    rooms?: Nullable<Nullable<string>[]>;
    roomDetails?: Nullable<Nullable<string>[]>;
    basementDetails?: Nullable<Nullable<string>[]>;
    floorCovering?: Nullable<Nullable<string>[]>;
    indoorFeatures?: Nullable<Nullable<string>[]>;
    buildingAmenities?: Nullable<Nullable<string>[]>;
    architectureStyle?: Nullable<Nullable<string>[]>;
    exterior?: Nullable<Nullable<string>[]>;
    outdoorAmenities?: Nullable<Nullable<string>[]>;
}

export interface UpdatePropertyInput {
    title?: Nullable<string>;
    description?: Nullable<string>;
    phoneNo?: Nullable<string>;
    price?: Nullable<number>;
    address?: Nullable<PropertyAddressInput>;
    noOfRooms?: Nullable<number>;
    noOfBedrooms?: Nullable<number>;
    noOfFullBathRooms?: Nullable<number>;
    noOf12BathRooms?: Nullable<number>;
    livingArea?: Nullable<number>;
    basementArea?: Nullable<number>;
    garageSpaces?: Nullable<number>;
    lotSizeAcres?: Nullable<number>;
    yearBuilt?: Nullable<number>;
    hoaDuesPerMonth?: Nullable<number>;
    stories?: Nullable<number>;
    propertyType?: Nullable<string>;
    coolingType?: Nullable<Nullable<string>[]>;
    heatingType?: Nullable<Nullable<string>[]>;
    heatingFuelType?: Nullable<Nullable<string>[]>;
    roofType?: Nullable<Nullable<string>[]>;
    viewType?: Nullable<Nullable<string>[]>;
    parkingType?: Nullable<Nullable<string>[]>;
    rooms?: Nullable<Nullable<string>[]>;
    roomDetails?: Nullable<Nullable<string>[]>;
    basementDetails?: Nullable<Nullable<string>[]>;
    floorCovering?: Nullable<Nullable<string>[]>;
    indoorFeatures?: Nullable<Nullable<string>[]>;
    buildingAmenities?: Nullable<Nullable<string>[]>;
    architectureStyle?: Nullable<Nullable<string>[]>;
    exterior?: Nullable<Nullable<string>[]>;
    outdoorAmenities?: Nullable<Nullable<string>[]>;
}

export interface RangeFilterInput {
    min?: Nullable<number>;
    max?: Nullable<number>;
}

export interface MapViewportInput {
    neLat: number;
    neLng: number;
    swLat: number;
    swLng: number;
}

export interface PropertyFilters {
    search?: Nullable<string>;
    page?: Nullable<number>;
    limit?: Nullable<number>;
    viewport?: Nullable<MapViewportInput>;
    city?: Nullable<string>;
    state?: Nullable<string>;
    streetAddress?: Nullable<Nullable<string>[]>;
    zipCode?: Nullable<string>;
    near?: Nullable<PropertyCoordinatesInput>;
    isActive?: Nullable<boolean>;
    keywords?: Nullable<Nullable<string>[]>;
    interior?: Nullable<Nullable<string>[]>;
    exterior?: Nullable<Nullable<string>[]>;
    propertySubType?: Nullable<Nullable<string>[]>;
    status?: Nullable<string>;
    viewType?: Nullable<Nullable<string>[]>;
    community?: Nullable<Nullable<string>[]>;
    price?: Nullable<RangeFilterInput>;
    lotSizeAcres?: Nullable<RangeFilterInput>;
    livingArea?: Nullable<RangeFilterInput>;
    stories?: Nullable<RangeFilterInput>;
    hoaDuesPerMonth?: Nullable<RangeFilterInput>;
    noOfBedrooms?: Nullable<RangeFilterInput>;
    garageSpaces?: Nullable<RangeFilterInput>;
    noOfBathrooms?: Nullable<RangeFilterInput>;
    roomsTotal?: Nullable<RangeFilterInput>;
    homeAge?: Nullable<RangeFilterInput>;
    daysOnHomello?: Nullable<RangeFilterInput>;
    sortBy?: Nullable<string>;
}

export interface ScheduleTourInput {
    propertyId: string;
    requesterId: string;
    date: Date;
    time: string;
    note?: Nullable<string>;
}

export interface ContactAgentInput {
    propertyId: string;
    isMls?: Nullable<boolean>;
    name: string;
    email: string;
    phone: string;
    message: string;
}

export interface ContactAgentResult {
    success: boolean;
    conversationId?: Nullable<string>;
    messageSentInApp: boolean;
    emailSent: boolean;
}

export interface IdInput {
    id?: Nullable<string>;
}

export interface EnumTypeInput {
    key?: Nullable<string>;
    value?: Nullable<string>;
}

export interface Pagination {
    skip?: Nullable<number>;
    limit?: Nullable<number>;
}

export interface RequestContext {
    searchTerm?: Nullable<string>;
    pagination?: Nullable<Pagination>;
    filters?: Nullable<EnumTypeInput[]>;
}

export interface CoordinatesInput {
    lat: number;
    lng: number;
}

export interface PlaceLocationInput {
    placeId?: Nullable<string>;
    address?: Nullable<string>;
    city?: Nullable<string>;
    state?: Nullable<string>;
    streetNumber?: Nullable<string>;
    route?: Nullable<string>;
    lat?: Nullable<number>;
    lng?: Nullable<number>;
}

export interface AddressInput {
    streetAddress?: Nullable<string>;
    city?: Nullable<string>;
    state?: Nullable<string>;
    zipCode?: Nullable<string>;
    coordinates?: Nullable<CoordinatesInput>;
}

export interface UpdateUserInput {
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    phone?: Nullable<string>;
    email?: Nullable<string>;
    bio?: Nullable<string>;
    isOnBoardingComplete?: Nullable<boolean>;
    isAccountDeactivated?: Nullable<boolean>;
    roles?: Nullable<Nullable<string>[]>;
    minPrice?: Nullable<number>;
    maxPrice?: Nullable<number>;
    propertyType?: Nullable<Nullable<string>[]>;
    customPropertyType?: Nullable<string>;
    currentLocation?: Nullable<CoordinatesInput>;
    preferredLocations?: Nullable<Nullable<PlaceLocationInput>[]>;
}

export interface RemoveRoleInput {
    userId: string;
    role: string;
}

export interface PaymentMethodInput {
    name: string;
    cardNumber: string;
    expiryDate: string;
    CVV: string;
    cardType?: Nullable<string>;
    zipCode?: Nullable<string>;
}

export interface SocialMediaProfileInput {
    platform: string;
    url: string;
}

export interface FavoritePlaceInput {
    name: string;
    address: string;
    category: string;
    coordinates: CoordinatesInput;
}

export interface LicenseDetailInput {
    type: string;
    state: string;
    licenseNumber: string;
    expiration: string;
}

export interface ProfessionalDetailsInput {
    professionalType?: Nullable<string>;
    businessName?: Nullable<string>;
    brokerageOrCompany?: Nullable<string>;
    specialties?: Nullable<Nullable<string>[]>;
    yearsOfExperience?: Nullable<number>;
    licenses?: Nullable<Nullable<LicenseDetailInput>[]>;
    realEstateLicenseIds?: Nullable<Nullable<LicenseDetailInput>[]>;
    mlsIds?: Nullable<Nullable<LicenseDetailInput>[]>;
    serviceAreaLocation?: Nullable<Nullable<PlaceLocationInput>[]>;
}

export interface ProfessionalDocumentInput {
    url: string;
    publicId: string;
    type: string;
    licenseNumber?: Nullable<string>;
}

export interface ReviewRatingInput {
    rating: number;
    comment: string;
}

export interface UserDocumentInput {
    url: string;
    publicId: string;
    type: string;
}

export interface TransformationDataInput {
    x?: Nullable<number>;
    y?: Nullable<number>;
    scale?: Nullable<number>;
    rotation?: Nullable<number>;
}

export interface CreateFurniturePreviewInput {
    propertyId: string;
    originalFurnitureUrl: string;
    furnitureImageBase64?: Nullable<string>;
    transformationData?: Nullable<TransformationDataInput>;
}

export interface BankAccountInput {
    type: string;
    balance: string;
}

export interface PreQualificationDetailsInput {
    homeBuyingJourneyStage?: Nullable<string>;
    targetPurchaseTimeframe?: Nullable<string>;
    targetLocation?: Nullable<string>;
    propertyUsage?: Nullable<string>;
    propertyType?: Nullable<string>;
    budget?: Nullable<string>;
    monthlyMortgageBudget?: Nullable<string>;
    downPaymentAvailable?: Nullable<string>;
    hasRealEstateAgent?: Nullable<string>;
    isUsCitizen?: Nullable<string>;
    citizenshipStatus?: Nullable<string>;
    hasForeclosure?: Nullable<string>;
    hasBankruptcy?: Nullable<string>;
    coBorrowerStatus?: Nullable<string>;
    militaryAffiliation?: Nullable<string>;
    firstTimeBuyer?: Nullable<string>;
    creditScore?: Nullable<string>;
    incomeSources?: Nullable<Nullable<string>[]>;
    annualIncomeBeforeTaxes?: Nullable<string>;
    grossAnnualIncome?: Nullable<string>;
    accounts?: Nullable<Nullable<BankAccountInput>[]>;
    additionalFundsPlanned?: Nullable<string>;
}

export interface ProfessionalDetailsFilterInput {
    licenseState?: Nullable<string>;
    needsVerifiedLicenseOnly?: Nullable<boolean>;
    serviceAreaMatch?: Nullable<string>;
}

export interface ProfessionalsFilterInput {
    type: string;
    search?: Nullable<string>;
    professionalFilter?: Nullable<ProfessionalDetailsFilterInput>;
    page: number;
    limit: number;
}

export interface UsersFilterInput {
    search?: Nullable<string>;
    roles?: Nullable<Nullable<string>[]>;
    identityStatus?: Nullable<string>;
    professionalStatus?: Nullable<string>;
    preQualificationStatus?: Nullable<string>;
    isAccountDeactivated?: Nullable<boolean>;
    page: number;
    limit: number;
}

export interface AuthResponse {
    accessToken?: Nullable<string>;
    refreshToken?: Nullable<string>;
    user?: Nullable<User>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
}

export interface IMutation {
    signUp(input: CreateUserInput): AuthResponse | Promise<AuthResponse>;

    signIn(input: SignInInput): AuthResponse | Promise<AuthResponse>;

    verifyEmailOtp(input: VerifyOtpInput): AuthResponse | Promise<AuthResponse>;

    resendOtp(email: string): AuthResponse | Promise<AuthResponse>;

    googleSignIn(input: GoogleSignInInput): AuthResponse | Promise<AuthResponse>;

    appleSignIn(input: AppleSignInInput): AuthResponse | Promise<AuthResponse>;

    forgotPassword(email: string): AuthResponse | Promise<AuthResponse>;

    resetPassword(input: ResetPasswordInput): AuthResponse | Promise<AuthResponse>;

    sendPhoneOtp(input: SendPhoneOtpInput): AuthResponse | Promise<AuthResponse>;

    verifyPhoneOtp(input: VerifyPhoneOtpInput): AuthResponse | Promise<AuthResponse>;

    resendPhoneOtp(userId: string): AuthResponse | Promise<AuthResponse>;

    adminSignIn(input: SignInInput): AuthResponse | Promise<AuthResponse>;

    setPassword(input: SetPasswordInput): AuthResponse | Promise<AuthResponse>;

    updatePassword(input: UpdatePasswordInput): AuthResponse | Promise<AuthResponse>;

    createConversation(participantId: string, propertyId?: Nullable<string>): Conversation | Promise<Conversation>;

    createGroupConversation(name: string, participantIds: string[], propertyId?: Nullable<string>): Conversation | Promise<Conversation>;

    addUsersToGroup(conversationId: string, userIds: string[]): Conversation | Promise<Conversation>;

    leaveGroup(conversationId: string): boolean | Promise<boolean>;

    archiveConversation(conversationId: string, archive: boolean): Conversation | Promise<Conversation>;

    deleteMessage(messageId: string): Message | Promise<Message>;

    addReaction(messageId: string, emoji: string): Message | Promise<Message>;

    removeReaction(messageId: string): Message | Promise<Message>;

    blockUser(userId: string): boolean | Promise<boolean>;

    unblockUser(userId: string): boolean | Promise<boolean>;

    reportMessage(messageId: string, reason: string): boolean | Promise<boolean>;

    createInspectionReport(input: CreateInspectionInput): Inspection | Promise<Inspection>;

    scheduleInspection(input: ScheduleInspectionInput): Inspection | Promise<Inspection>;

    updateInspectionAppointmentStatus(id: string, status: string): Inspection | Promise<Inspection>;

    uploadInspectionReport(input: UploadInspectionReportInput): Inspection | Promise<Inspection>;

    updateInspectionFindings(id: string, findings: InspectionFindingInput[]): Inspection | Promise<Inspection>;

    createRepairRequestsFromFindings(inspectionId: string): RepairRequest[] | Promise<RepairRequest[]>;

    requestQuotes(repairRequestId: string, contractorIds: string[], deadline?: Nullable<Date>): any[] | Promise<any[]>;

    respondToQuoteRequest(id: string, accept: boolean): any | Promise<any>;

    submitBid(input: SubmitBidInput): any | Promise<any>;

    selectContractor(repairRequestId: string, bidId: string): RepairRequest | Promise<RepairRequest>;

    requestRepairAppointment(input: RequestRepairAppointmentInput): any | Promise<any>;

    updateRepairAppointmentStatus(id: string, status: string): any | Promise<any>;

    uploadRepairProof(repairRequestId: string, documents: any[], notes?: Nullable<string>): RepairRequest | Promise<RepairRequest>;

    confirmRepairComplete(repairRequestId: string): RepairRequest | Promise<RepairRequest>;

    markNotificationRead(id: string): Notification | Promise<Notification>;

    markAllNotificationsRead(): boolean | Promise<boolean>;

    sendManualNotification(userIds: string[], title: string, message: string, type?: Nullable<string>): boolean | Promise<boolean>;

    updateRenterProfile(input: UpdateRenterProfileInput): RenterProfile | Promise<RenterProfile>;

    createProperty(input: CreatePropertyInput): Property | Promise<Property>;

    updateProperty(id: string, input: UpdatePropertyInput): Property | Promise<Property>;

    setPropertyActive(id: string, isActive: boolean): Property | Promise<Property>;

    uploadPropertyImages(propertyId: string, images: string[]): Property | Promise<Property>;

    scheduleTour(input: ScheduleTourInput): Tour | Promise<Tour>;

    updateTourStatus(id: string, status: string): Tour | Promise<Tour>;

    contactAgent(input: ContactAgentInput): ContactAgentResult | Promise<ContactAgentResult>;

    removeUser(id: string): Nullable<User> | Promise<Nullable<User>>;

    updateUser(userId: string, input: UpdateUserInput): User | Promise<User>;

    removeRole(input: RemoveRoleInput): User | Promise<User>;

    uploadProfileImage(userId: string, base64Image: string): User | Promise<User>;

    togglePropertyBookmark(propertyId: string): User | Promise<User>;

    updateNotificationPreferences(preferences: Nullable<string>[]): UserDetails | Promise<UserDetails>;

    addUpdateUserAddress(input: AddressInput): UserDetails | Promise<UserDetails>;

    addPaymentMethod(input: PaymentMethodInput): UserDetails | Promise<UserDetails>;

    removePaymentMethod(name: string): UserDetails | Promise<UserDetails>;

    updatePaymentMethod(name: string, input: PaymentMethodInput): UserDetails | Promise<UserDetails>;

    addSocialMediaProfile(input: SocialMediaProfileInput): UserDetails | Promise<UserDetails>;

    removeSocialMediaProfile(platform: string): UserDetails | Promise<UserDetails>;

    updateSocialMediaProfile(platform: string, input: SocialMediaProfileInput): UserDetails | Promise<UserDetails>;

    addReviewRating(userId: string, input: ReviewRatingInput): Review | Promise<Review>;

    toggleAccountDeactivation(userId: string, isDeactivated: boolean): User | Promise<User>;

    toggleOnboardingStatus(isComplete: boolean): User | Promise<User>;

    registerDeviceToken(deviceTokenArn: string, platform?: Nullable<string>): User | Promise<User>;

    updateProfessionalDetails(input: ProfessionalDetailsInput): UserDetails | Promise<UserDetails>;

    submitProfessionalApplication(input: ProfessionalDetailsInput): UserDetails | Promise<UserDetails>;

    addProfessionalDocument(input: ProfessionalDocumentInput): UserDetails | Promise<UserDetails>;

    removeProfessionalDocument(publicId: string): UserDetails | Promise<UserDetails>;

    updateLicenseStatus(userId: string, licenseType: string, licenseNumber: string, status: string, note?: Nullable<string>): UserDetails | Promise<UserDetails>;

    updateProfessionalStatus(userId: string, status: VerificationStatus, note?: Nullable<string>): UserDetails | Promise<UserDetails>;

    updatePreQualificationDetails(input: PreQualificationDetailsInput): UserDetails | Promise<UserDetails>;

    submitPreQualification(input: PreQualificationDetailsInput): UserDetails | Promise<UserDetails>;

    updatePreQualificationStatus(userId: string, status: VerificationStatus, note?: Nullable<string>): UserDetails | Promise<UserDetails>;

    addUserDocument(input: UserDocumentInput): UserDetails | Promise<UserDetails>;

    removeUserDocument(publicId: string): UserDetails | Promise<UserDetails>;

    submitIdentityVerification(): UserDetails | Promise<UserDetails>;

    updateIdentityStatus(userId: string, status: VerificationStatus, note?: Nullable<string>): UserDetails | Promise<UserDetails>;
}

export interface LinkPreview {
    url: string;
    title?: Nullable<string>;
    description?: Nullable<string>;
    image?: Nullable<string>;
}

export interface MessageReaction {
    userId: string;
    emoji: string;
}

export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    type: string;
    text?: Nullable<string>;
    mediaUrl?: Nullable<string>;
    mediaKey?: Nullable<string>;
    mimeType?: Nullable<string>;
    fileName?: Nullable<string>;
    fileSize?: Nullable<number>;
    duration?: Nullable<number>;
    linkPreview?: Nullable<LinkPreview>;
    replyToId?: Nullable<string>;
    reactions?: Nullable<Nullable<MessageReaction>[]>;
    status: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface ChatParticipant {
    userId: string;
    roles: Nullable<string>[];
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    profileImage?: Nullable<JSON>;
}

export interface Conversation {
    id: string;
    participants: ChatParticipant[];
    type: string;
    name?: Nullable<string>;
    property?: Nullable<string>;
    adminIds?: Nullable<string[]>;
    lastMessage?: Nullable<Message>;
    createdAt: Date;
    updatedAt: Date;
}

export interface InboxEntry {
    conversation: Conversation;
    participantRole: string;
    unreadCount: number;
}

export interface IQuery {
    getInbox(limit?: Nullable<number>): InboxEntry[] | Promise<InboxEntry[]>;

    getMessages(conversationId: string, limit?: Nullable<number>, cursor?: Nullable<string>): Message[] | Promise<Message[]>;

    searchMessages(query: string, conversationId?: Nullable<string>): Message[] | Promise<Message[]>;

    getConversation(id: string): Nullable<Conversation> | Promise<Nullable<Conversation>>;

    healthCheck(): string | Promise<string>;

    inspectionsByProperty(propertyId: string): Nullable<Inspection>[] | Promise<Nullable<Inspection>[]>;

    activeInspectionForProperty(propertyId: string): Nullable<Inspection> | Promise<Nullable<Inspection>>;

    inspection(id: string): Nullable<Inspection> | Promise<Nullable<Inspection>>;

    myInspectorAppointments(): Nullable<Inspection>[] | Promise<Nullable<Inspection>[]>;

    repairBoard(propertyId: string): any[] | Promise<any[]>;

    repairRequest(id: string): Nullable<RepairRequest> | Promise<Nullable<RepairRequest>>;

    compareBids(repairRequestId: string): any[] | Promise<any[]>;

    myContractorQuoteRequests(): any[] | Promise<any[]>;

    myContractorAppointments(): any[] | Promise<any[]>;

    repairAppointmentByRepair(repairRequestId: string): any | Promise<any>;

    providerReliability(userId: string): any | Promise<any>;

    myNotifications(limit?: Nullable<number>, skip?: Nullable<number>): Nullable<Notification>[] | Promise<Nullable<Notification>[]>;

    myUnreadNotificationCount(): NotificationCount | Promise<NotificationCount>;

    myRenterProfile(): Nullable<RenterProfile> | Promise<Nullable<RenterProfile>>;

    mapProperties(filters?: Nullable<PropertyFilters>): Nullable<MapPropertyMarker>[] | Promise<Nullable<MapPropertyMarker>[]>;

    properties(filters?: Nullable<PropertyFilters>): PropertyListingPage | Promise<PropertyListingPage>;

    propertiesCount(filters?: Nullable<PropertyFilters>): number | Promise<number>;

    myProperties(): Nullable<PropertyListing>[] | Promise<Nullable<PropertyListing>[]>;

    userProperties(userId: string): Nullable<PropertyListing>[] | Promise<Nullable<PropertyListing>[]>;

    property(id: string, isMls?: Nullable<boolean>): Nullable<Property> | Promise<Nullable<Property>>;

    bookmarkedProperties(): Nullable<PropertyListing>[] | Promise<Nullable<PropertyListing>[]>;

    myScheduledTours(): Nullable<Tour>[] | Promise<Nullable<Tour>[]>;

    propertyTours(propertyId: string): Nullable<Tour>[] | Promise<Nullable<Tour>[]>;

    getEnum(enumName: string): Nullable<EnumType>[] | Promise<Nullable<EnumType>[]>;

    users(filter: UsersFilterInput): PaginatedUsers | Promise<PaginatedUsers>;

    user(id: string): Nullable<User> | Promise<Nullable<User>>;

    me(id: string): Nullable<User> | Promise<Nullable<User>>;

    userPaymentMethods(): Nullable<Nullable<PaymentMethod>[]> | Promise<Nullable<Nullable<PaymentMethod>[]>>;

    userSocialMediaProfiles(): Nullable<Nullable<SocialMediaProfile>[]> | Promise<Nullable<Nullable<SocialMediaProfile>[]>>;

    userProfessionalDetails(): Nullable<Nullable<ProfessionalDetails>[]> | Promise<Nullable<Nullable<ProfessionalDetails>[]>>;

    userReviews(userId: string): Nullable<Nullable<Review>[]> | Promise<Nullable<Nullable<Review>[]>>;

    userPreQualificationDetails(): Nullable<PreQualificationDetails> | Promise<Nullable<PreQualificationDetails>>;

    professionals(filter: ProfessionalsFilterInput): PaginatedProfessionals | Promise<PaginatedProfessionals>;
}

export interface InspectionSection {
    name: string;
    status: string;
    notes?: Nullable<string>;
    photos?: Nullable<Nullable<string>[]>;
}

export interface InspectionDocument {
    url: string;
    publicId: string;
}

export interface InspectionFinding {
    id: string;
    title: string;
    severity: string;
    trade?: Nullable<string>;
    notes?: Nullable<string>;
    photoUrls?: Nullable<Nullable<string>[]>;
    selectedForRepair: boolean;
    source: string;
}

export interface Inspection {
    id: string;
    propertyId: string;
    scheduledById?: Nullable<string>;
    inspectorId?: Nullable<string>;
    date?: Nullable<Date>;
    time?: Nullable<string>;
    estimatedPrice?: Nullable<number>;
    contactNote?: Nullable<string>;
    appointmentStatus: string;
    sections?: Nullable<Nullable<InspectionSection>[]>;
    inspectionNotes?: Nullable<string>;
    inspectionDocuments?: Nullable<Nullable<InspectionDocument>[]>;
    findings?: Nullable<Nullable<InspectionFinding>[]>;
    status?: Nullable<string>;
    reportUploaded: boolean;
    createdAt?: Nullable<Date>;
    updatedAt?: Nullable<Date>;
}

export interface RepairRequest {
    id: string;
    propertyId: string;
    inspectionId: string;
    createdById: string;
    trade: string;
    status: string;
    selectedContractorId?: Nullable<string>;
    selectedBidId?: Nullable<string>;
    nextAction?: Nullable<string>;
    createdAt?: Nullable<Date>;
    updatedAt?: Nullable<Date>;
}

export interface Notification {
    id: string;
    recipientId: string;
    senderId?: Nullable<string>;
    title: string;
    message: string;
    type: string;
    metadata?: Nullable<JSON>;
    isRead: boolean;
    createdAt?: Nullable<Date>;
    updatedAt?: Nullable<Date>;
}

export interface NotificationCount {
    count: number;
}

export interface RentalHistory {
    address?: Nullable<string>;
    landlordName?: Nullable<string>;
    landlordPhone?: Nullable<string>;
    lengthOfStay?: Nullable<string>;
    reasonOfLeaving?: Nullable<string>;
}

export interface RenterDocument {
    url?: Nullable<string>;
    publicId?: Nullable<string>;
}

export interface RenterProfile {
    id?: Nullable<string>;
    userId?: Nullable<string>;
    employmentStatus?: Nullable<string>;
    employerName?: Nullable<string>;
    jobTitle?: Nullable<string>;
    monthlyIncome?: Nullable<number>;
    employmentLengthYears?: Nullable<number>;
    currentAddress?: Nullable<string>;
    document_proofOfIdentity?: Nullable<RenterDocument>;
    document_bankStatement?: Nullable<RenterDocument>;
    document_proofOfIncome?: Nullable<RenterDocument>;
    rentalHistories?: Nullable<Nullable<RentalHistory>[]>;
    createdAt?: Nullable<Date>;
    updatedAt?: Nullable<Date>;
}

export interface PropertyCoordinates {
    lat?: Nullable<number>;
    lng?: Nullable<number>;
}

export interface PropertyAddress {
    streetAddress?: Nullable<string>;
    city?: Nullable<string>;
    state?: Nullable<string>;
    zipCode?: Nullable<string>;
    coordinates?: Nullable<PropertyCoordinates>;
}

export interface PropertyPhoto {
    url?: Nullable<string>;
    publicId?: Nullable<string>;
    caption?: Nullable<string>;
}

export interface Property {
    id?: Nullable<string>;
    title?: Nullable<string>;
    description?: Nullable<string>;
    standardStatus?: Nullable<string>;
    phoneNo?: Nullable<string>;
    price?: Nullable<number>;
    address?: Nullable<PropertyAddress>;
    noOfRooms?: Nullable<number>;
    noOfBedrooms?: Nullable<number>;
    noOfFullBathRooms?: Nullable<number>;
    noOf12BathRooms?: Nullable<number>;
    livingArea?: Nullable<number>;
    basementArea?: Nullable<number>;
    garageSpaces?: Nullable<number>;
    lotSizeAcres?: Nullable<number>;
    yearBuilt?: Nullable<number>;
    hoaDuesPerMonth?: Nullable<number>;
    propertyType?: Nullable<string>;
    propertySubType?: Nullable<string>;
    coolingType?: Nullable<Nullable<string>[]>;
    heatingType?: Nullable<Nullable<string>[]>;
    heatingFuelType?: Nullable<Nullable<string>[]>;
    roofType?: Nullable<Nullable<string>[]>;
    viewType?: Nullable<Nullable<string>[]>;
    parkingType?: Nullable<Nullable<string>[]>;
    rooms?: Nullable<Nullable<string>[]>;
    roomDetails?: Nullable<Nullable<string>[]>;
    basementDetails?: Nullable<Nullable<string>[]>;
    floorCovering?: Nullable<Nullable<string>[]>;
    indoorFeatures?: Nullable<Nullable<string>[]>;
    buildingAmenities?: Nullable<Nullable<string>[]>;
    architectureStyle?: Nullable<Nullable<string>[]>;
    exterior?: Nullable<Nullable<string>[]>;
    outdoorAmenities?: Nullable<Nullable<string>[]>;
    photos?: Nullable<Nullable<string>[]>;
    isActive?: Nullable<boolean>;
    createdBy?: Nullable<string>;
    createdAt?: Nullable<Date>;
    updatedAt?: Nullable<Date>;
    isMls?: Nullable<boolean>;
    activeContractId?: Nullable<string>;
    listAgentName?: Nullable<string>;
    listAgentEmail?: Nullable<string>;
    listAgentPhone?: Nullable<string>;
    daysOnMarket?: Nullable<number>;
    parkingFeatures?: Nullable<Nullable<string>[]>;
    patioAndPorchFeatures?: Nullable<Nullable<string>[]>;
    fireplacesTotal?: Nullable<number>;
    heating?: Nullable<Nullable<string>[]>;
    cooling?: Nullable<Nullable<string>[]>;
    appliances?: Nullable<Nullable<string>[]>;
    roomsTotal?: Nullable<number>;
    basement?: Nullable<Nullable<string>[]>;
    lotSizeSource?: Nullable<string>;
    constructionMaterials?: Nullable<Nullable<string>[]>;
    taxAnnualAmount?: Nullable<number>;
    view?: Nullable<Nullable<string>[]>;
    stories?: Nullable<number>;
}

export interface PropertyListing {
    id?: Nullable<string>;
    title?: Nullable<string>;
    propertyType?: Nullable<string>;
    propertySubType?: Nullable<string>;
    price?: Nullable<number>;
    address?: Nullable<PropertyAddress>;
    livingArea?: Nullable<number>;
    noOfBedrooms?: Nullable<number>;
    noOfFullBathRooms?: Nullable<number>;
    noOf12BathRooms?: Nullable<number>;
    photos?: Nullable<Nullable<string>[]>;
    isActive?: Nullable<boolean>;
    createdBy?: Nullable<string>;
    isMls?: Nullable<boolean>;
}

export interface PropertyListingPage {
    data: Nullable<PropertyListing>[];
    total?: Nullable<number>;
    page: number;
    totalPages?: Nullable<number>;
    hasMore: boolean;
}

export interface MapPropertyMarker {
    id: string;
    title?: Nullable<string>;
    price?: Nullable<number>;
    address?: Nullable<PropertyAddress>;
    photos?: Nullable<Nullable<string>[]>;
    propertyType?: Nullable<string>;
    livingArea?: Nullable<number>;
    noOfBedrooms?: Nullable<number>;
    noOfFullBathRooms?: Nullable<number>;
    noOf12BathRooms?: Nullable<number>;
    isMls?: Nullable<boolean>;
}

export interface Tour {
    id: string;
    requesterId: string;
    propertyId: string;
    date: Date;
    time: string;
    note?: Nullable<string>;
    status: string;
    createdAt?: Nullable<Date>;
    updatedAt?: Nullable<Date>;
}

export interface EnumType {
    key?: Nullable<string>;
    value?: Nullable<string>;
}

export interface ResponseContext {
    total?: Nullable<number>;
    message?: Nullable<string>;
    data?: Nullable<JSON>;
}

export interface Coordinates {
    lat?: Nullable<number>;
    lng?: Nullable<number>;
}

export interface PlaceLocation {
    placeId?: Nullable<string>;
    address?: Nullable<string>;
    city?: Nullable<string>;
    state?: Nullable<string>;
    streetNumber?: Nullable<string>;
    route?: Nullable<string>;
    lat?: Nullable<number>;
    lng?: Nullable<number>;
}

export interface ProfileImage {
    url?: Nullable<string>;
    publicId?: Nullable<string>;
}

export interface UserPreferences {
    minPrice?: Nullable<number>;
    maxPrice?: Nullable<number>;
    propertyType?: Nullable<Nullable<string>[]>;
    customPropertyType?: Nullable<string>;
    currentLocation?: Nullable<Coordinates>;
    preferredLocations?: Nullable<Nullable<PlaceLocation>[]>;
}

export interface StatusRecord {
    status?: Nullable<VerificationStatus>;
    note?: Nullable<string>;
    updatedAt?: Nullable<Date>;
}

export interface User {
    id?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    email?: Nullable<string>;
    phone?: Nullable<string>;
    profileImage?: Nullable<ProfileImage>;
    roles?: Nullable<Nullable<string>[]>;
    preferences?: Nullable<UserPreferences>;
    isActive?: Nullable<boolean>;
    isOnBoardingComplete?: Nullable<boolean>;
    isAccountDeactivated?: Nullable<boolean>;
    hasPassword?: Nullable<boolean>;
    userDetails?: Nullable<UserDetails>;
    createdAt?: Nullable<Date>;
    updatedAt?: Nullable<Date>;
}

export interface Address {
    streetAddress?: Nullable<string>;
    city?: Nullable<string>;
    state?: Nullable<string>;
    zipCode?: Nullable<string>;
    coordinates?: Nullable<Coordinates>;
}

export interface PaymentMethod {
    name?: Nullable<string>;
    cardNumber?: Nullable<string>;
    expiryDate?: Nullable<string>;
    CVV?: Nullable<string>;
    cardType?: Nullable<string>;
    zipCode?: Nullable<string>;
}

export interface SocialMediaProfile {
    platform?: Nullable<string>;
    url?: Nullable<string>;
}

export interface FavoritePlace {
    id?: Nullable<string>;
    name?: Nullable<string>;
    address?: Nullable<string>;
    category?: Nullable<string>;
    coordinates?: Nullable<Coordinates>;
}

export interface LicenseDetail {
    type?: Nullable<string>;
    state?: Nullable<string>;
    licenseNumber?: Nullable<string>;
    expiration?: Nullable<string>;
    licenseStatus?: Nullable<string>;
    note?: Nullable<string>;
}

export interface ProfessionalDocument {
    url?: Nullable<string>;
    publicId?: Nullable<string>;
    type?: Nullable<string>;
    licenseNumber?: Nullable<string>;
    uploadedAt?: Nullable<Date>;
}

export interface ProfessionalDetails {
    professionalType?: Nullable<string>;
    businessName?: Nullable<string>;
    brokerageOrCompany?: Nullable<string>;
    specialties?: Nullable<Nullable<string>[]>;
    yearsOfExperience?: Nullable<number>;
    licenses?: Nullable<Nullable<LicenseDetail>[]>;
    realEstateLicenseIds?: Nullable<Nullable<LicenseDetail>[]>;
    mlsIds?: Nullable<Nullable<LicenseDetail>[]>;
    serviceAreaLocation?: Nullable<Nullable<PlaceLocation>[]>;
    supportingDocuments?: Nullable<Nullable<ProfessionalDocument>[]>;
    submittedAt?: Nullable<Date>;
    resubmissionRequested?: Nullable<boolean>;
    professionalStatus?: Nullable<StatusRecord>;
}

export interface Review {
    id?: Nullable<string>;
    targetUser?: Nullable<string>;
    reviewerId?: Nullable<string>;
    rating?: Nullable<number>;
    comment?: Nullable<string>;
    createdAt?: Nullable<Date>;
}

export interface UserDocument {
    url?: Nullable<string>;
    publicId?: Nullable<string>;
    type?: Nullable<string>;
    uploadedAt?: Nullable<Date>;
}

export interface UserDetails {
    id?: Nullable<string>;
    user?: Nullable<string>;
    isEmailVerified?: Nullable<boolean>;
    isPhoneVerified?: Nullable<boolean>;
    identityStatus?: Nullable<StatusRecord>;
    bio?: Nullable<string>;
    address?: Nullable<Address>;
    bookmarkedProperties?: Nullable<Nullable<string>[]>;
    notificationPreferences?: Nullable<Nullable<string>[]>;
    paymentMethods?: Nullable<Nullable<PaymentMethod>[]>;
    socialMediaProfiles?: Nullable<Nullable<SocialMediaProfile>[]>;
    favoritePlaces?: Nullable<Nullable<FavoritePlace>[]>;
    professionalDetails?: Nullable<Nullable<ProfessionalDetails>[]>;
    preQualificationDetails?: Nullable<PreQualificationDetails>;
    userDocuments?: Nullable<Nullable<UserDocument>[]>;
    createdAt?: Nullable<Date>;
    updatedAt?: Nullable<Date>;
}

export interface BankAccount {
    type?: Nullable<string>;
    balance?: Nullable<string>;
}

export interface PreQualificationDetails {
    id?: Nullable<string>;
    homeBuyingJourneyStage?: Nullable<string>;
    targetPurchaseTimeframe?: Nullable<string>;
    targetLocation?: Nullable<string>;
    propertyUsage?: Nullable<string>;
    propertyType?: Nullable<string>;
    budget?: Nullable<string>;
    monthlyMortgageBudget?: Nullable<string>;
    downPaymentAvailable?: Nullable<string>;
    hasRealEstateAgent?: Nullable<string>;
    isUsCitizen?: Nullable<string>;
    citizenshipStatus?: Nullable<string>;
    hasForeclosure?: Nullable<string>;
    hasBankruptcy?: Nullable<string>;
    coBorrowerStatus?: Nullable<string>;
    militaryAffiliation?: Nullable<string>;
    firstTimeBuyer?: Nullable<string>;
    creditScore?: Nullable<string>;
    incomeSources?: Nullable<Nullable<string>[]>;
    annualIncomeBeforeTaxes?: Nullable<string>;
    grossAnnualIncome?: Nullable<string>;
    accounts?: Nullable<Nullable<BankAccount>[]>;
    additionalFundsPlanned?: Nullable<string>;
    preQualificationStatus?: Nullable<StatusRecord>;
}

export interface TransformationData {
    x?: Nullable<number>;
    y?: Nullable<number>;
    scale?: Nullable<number>;
    rotation?: Nullable<number>;
}

export interface FurniturePreview {
    id?: Nullable<string>;
    user?: Nullable<string>;
    propertyId?: Nullable<string>;
    originalFurnitureUrl?: Nullable<string>;
    processedFurnitureUrl?: Nullable<string>;
    transformationData?: Nullable<TransformationData>;
    createdAt?: Nullable<Date>;
    updatedAt?: Nullable<Date>;
}

export interface PaginatedUsers {
    data: Nullable<User>[];
    total: number;
    page: number;
    limit: number;
}

export interface PaginatedProfessionals {
    data: Nullable<User>[];
    total: number;
    page: number;
    limit: number;
}

export type JSON = any;
type Nullable<T> = T | null;
