import { gql } from "@apollo/client";

export const REPAIR_REQUEST_FIELDS = gql`
  fragment RepairRequestFields on RepairRequest {
    id
    propertyId
    inspectionId
    createdById
    trade
    items {
      findingId
      title
      severity
      notes
      photoUrls
      reportExcerpt
    }
    status
    selectedContractorId
    selectedBidId
    desiredCompletionDate
    proofDocuments {
      url
      publicId
      kind
    }
    completionNotes
    nextAction
    createdAt
    updatedAt
  }
`;

export const repairBoardQuery = gql`
  query RepairBoard($propertyId: String!) {
    repairBoard(propertyId: $propertyId) {
      repair {
        ...RepairRequestFields
      }
      quoteCount
      bidCount
      appointment {
        id
        date
        time
        status
        contractorId
      }
    }
  }
  ${REPAIR_REQUEST_FIELDS}
`;

export const repairRequestQuery = gql`
  query RepairRequest($id: String!) {
    repairRequest(id: $id) {
      ...RepairRequestFields
    }
  }
  ${REPAIR_REQUEST_FIELDS}
`;

export const compareBidsQuery = gql`
  query CompareBids($repairRequestId: String!) {
    compareBids(repairRequestId: $repairRequestId) {
      id
      quoteRequestId
      repairRequestId
      contractorId
      contractorName
      amount
      earliestAvailability
      notes
      status
      reliabilityPercent
      documents {
        url
        publicId
      }
      createdAt
    }
  }
`;

export const myContractorQuoteRequestsQuery = gql`
  query MyContractorQuoteRequests {
    myContractorQuoteRequests {
      id
      repairRequestId
      propertyId
      contractorId
      status
      deadline
      createdAt
    }
  }
`;

export const myContractorAppointmentsQuery = gql`
  query MyContractorAppointments {
    myContractorAppointments {
      id
      repairRequestId
      propertyId
      date
      time
      status
    }
  }
`;

export const repairAppointmentByRepairQuery = gql`
  query RepairAppointmentByRepair($repairRequestId: String!) {
    repairAppointmentByRepair(repairRequestId: $repairRequestId) {
      id
      repairRequestId
      date
      time
      status
      note
      contractorId
    }
  }
`;

export const providerReliabilityQuery = gql`
  query ProviderReliability($userId: String!) {
    providerReliability(userId: $userId) {
      userId
      reliabilityPercent
      quoteResponseRate
      appointmentShowRate
      cancellationRate
      onTimeCompletionRate
      averageRating
      jobsCompleted
    }
  }
`;

export const requestQuotesMutation = gql`
  mutation RequestQuotes(
    $repairRequestId: String!
    $contractorIds: [String!]!
    $deadline: Date
  ) {
    requestQuotes(
      repairRequestId: $repairRequestId
      contractorIds: $contractorIds
      deadline: $deadline
    ) {
      id
      contractorId
      status
      deadline
    }
  }
`;

export const respondToQuoteRequestMutation = gql`
  mutation RespondToQuoteRequest($id: String!, $accept: Boolean!) {
    respondToQuoteRequest(id: $id, accept: $accept) {
      id
      status
      respondedAt
    }
  }
`;

export const submitBidMutation = gql`
  mutation SubmitBid($input: SubmitBidInput!) {
    submitBid(input: $input) {
      id
      amount
      status
      reliabilityPercent
    }
  }
`;

export const selectContractorMutation = gql`
  mutation SelectContractor($repairRequestId: String!, $bidId: String!) {
    selectContractor(repairRequestId: $repairRequestId, bidId: $bidId) {
      ...RepairRequestFields
    }
  }
  ${REPAIR_REQUEST_FIELDS}
`;

export const requestRepairAppointmentMutation = gql`
  mutation RequestRepairAppointment($input: RequestRepairAppointmentInput!) {
    requestRepairAppointment(input: $input) {
      id
      date
      time
      status
    }
  }
`;

export const updateRepairAppointmentStatusMutation = gql`
  mutation UpdateRepairAppointmentStatus($id: String!, $status: String!) {
    updateRepairAppointmentStatus(id: $id, status: $status) {
      id
      status
    }
  }
`;

export const uploadRepairProofMutation = gql`
  mutation UploadRepairProof(
    $repairRequestId: String!
    $documents: [RepairProofDocumentInput!]!
    $notes: String
  ) {
    uploadRepairProof(
      repairRequestId: $repairRequestId
      documents: $documents
      notes: $notes
    ) {
      ...RepairRequestFields
    }
  }
  ${REPAIR_REQUEST_FIELDS}
`;

export const confirmRepairCompleteMutation = gql`
  mutation ConfirmRepairComplete($repairRequestId: String!) {
    confirmRepairComplete(repairRequestId: $repairRequestId) {
      ...RepairRequestFields
    }
  }
  ${REPAIR_REQUEST_FIELDS}
`;
