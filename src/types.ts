import type { ComponentProps } from 'react';
import type { Feather } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof Feather>['name'];

export type StatusKey = 'new' | 'processing' | 'assigned' | 'delivering' | 'delivered' | 'stuck';
export type ServiceType = 'door_door' | 'door_center' | 'center_door';
export type SpeedKey = 'instant' | 'fast' | 'economic';
export type PayMethod = 'card' | 'sham' | 'syriatel';

export interface LatLng {
  lat: number;
  lng: number;
}
export interface Center {
  id: string;
  name: string;
  lat: number;
  lng: number;
}
export interface City {
  id: string;
  name: string;
  lat: number;
  lng: number;
  centers: Center[];
}

export interface Parcel {
  categoryId: string;
  typeName: string;
  length: number;
  width: number;
  height: number;
  weight: number;
  fragile: boolean;
  liquid: boolean;
}

export interface Party {
  name: string;
  phone: string;
  registered: boolean;
}

export interface Endpoint {
  kind: 'door' | 'center';
  cityId: string;
  centerId?: string;
  point?: LatLng;
  note?: string;
}

export interface Delivery {
  service: ServiceType;
  speed: SpeedKey;
  pickup: Endpoint;
  dropoff: Endpoint;
}

export interface TimelineEntry {
  status: StatusKey;
  at: number;
  text: string;
}

export interface Capacity {
  kind: 'personal' | 'company';
  companyId?: string;
  label: string;
  docLabel: string;
}

export interface Order {
  id: string;
  number: string;
  createdAt: number;
  capacity: Capacity;
  sender: Party;
  receiver: Party;
  parcels: Parcel[];
  cod: boolean;
  payMethod: PayMethod | null;
  shippingPaid: boolean;
  delivery?: Delivery;
  status: StatusKey;
  timeline: TimelineEntry[];
  courier?: { name: string; phone: string };
}

export interface Company {
  id: string;
  name: string;
  registerNo: string;
  address: string;
  phone: string;
  docName: string;
  docUri: string;
  status: 'pending' | 'approved';
  submittedAt: number;
}

export interface Profile {
  fullName: string;
  nationalId: string;
  idPhotoUri?: string;
}

export interface Notif {
  id: string;
  orderId?: string;
  status?: StatusKey;
  title: string;
  body: string;
  at: number;
  read: boolean;
}
