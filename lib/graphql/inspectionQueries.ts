import { gql } from "@apollo/client";

export const INSPECTION_FIELDS = gql`
  fragment InspectionFields on Inspection {
    id
    propertyId
    scheduledById
    inspectorId
    date
    time
    estimatedPrice
    contactNote
    appointmentStatus
    sections {
      name
      status
      notes
      photos
    }
    inspectionNotes
    inspectionDocuments {
      url
      publicId
    }
    findings {
      id
      title
      severity
      trade
      notes
      photoUrls
      selectedForRepair
      source
    }
    status
    reportUploaded
    createdAt
    updatedAt
  }
`;

export const createInspectionReportMutation = gql`
  mutation CreateInspectionReport($input: CreateInspectionInput!) {
    createInspectionReport(input: $input) {
      ...InspectionFields
    }
  }
  ${INSPECTION_FIELDS}
`;

export const scheduleInspectionMutation = gql`
  mutation ScheduleInspection($input: ScheduleInspectionInput!) {
    scheduleInspection(input: $input) {
      ...InspectionFields
    }
  }
  ${INSPECTION_FIELDS}
`;

export const updateInspectionAppointmentStatusMutation = gql`
  mutation UpdateInspectionAppointmentStatus($id: String!, $status: String!) {
    updateInspectionAppointmentStatus(id: $id, status: $status) {
      ...InspectionFields
    }
  }
  ${INSPECTION_FIELDS}
`;

export const uploadInspectionReportMutation = gql`
  mutation UploadInspectionReport($input: UploadInspectionReportInput!) {
    uploadInspectionReport(input: $input) {
      ...InspectionFields
    }
  }
  ${INSPECTION_FIELDS}
`;

export const updateInspectionFindingsMutation = gql`
  mutation UpdateInspectionFindings(
    $id: String!
    $findings: [InspectionFindingInput!]!
  ) {
    updateInspectionFindings(id: $id, findings: $findings) {
      ...InspectionFields
    }
  }
  ${INSPECTION_FIELDS}
`;

export const createRepairRequestsFromFindingsMutation = gql`
  mutation CreateRepairRequestsFromFindings($inspectionId: String!) {
    createRepairRequestsFromFindings(inspectionId: $inspectionId) {
      id
      trade
      status
      propertyId
      nextAction
    }
  }
`;

export const inspectionsByPropertyQuery = gql`
  query InspectionsByProperty($propertyId: String!) {
    inspectionsByProperty(propertyId: $propertyId) {
      ...InspectionFields
    }
  }
  ${INSPECTION_FIELDS}
`;

export const activeInspectionForPropertyQuery = gql`
  query ActiveInspectionForProperty($propertyId: String!) {
    activeInspectionForProperty(propertyId: $propertyId) {
      ...InspectionFields
    }
  }
  ${INSPECTION_FIELDS}
`;

export const inspectionQuery = gql`
  query Inspection($id: String!) {
    inspection(id: $id) {
      ...InspectionFields
    }
  }
  ${INSPECTION_FIELDS}
`;

export const myInspectorAppointmentsQuery = gql`
  query MyInspectorAppointments {
    myInspectorAppointments {
      ...InspectionFields
    }
  }
  ${INSPECTION_FIELDS}
`;
