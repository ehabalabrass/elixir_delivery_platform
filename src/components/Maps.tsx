import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView, { WebViewMessageEvent, WebViewProps } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme';
import type { LatLng } from '../types';
import { Button, ErrorState, Loading, Text } from './ui';

/* خرائط OpenStreetMap عبر Leaflet داخل WebView: بدون مفتاح API وتعمل في Expo Go */

const HEAD =
  '<!DOCTYPE html><html><head><meta charset="utf-8"/>' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>' +
  '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>' +
  '<style>html,body,#map{height:100%;margin:0;padding:0}body{background:#F5F7FA}' +
  '.pin{width:30px;height:30px;border-radius:15px;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);color:#fff;font:700 13px/24px Arial;text-align:center}' +
  '.leaflet-control-attribution{font-size:9px}</style></head><body><div id="map"></div>' +
  '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>';
const TAIL = '</script></body></html>';

// حل مشكلة أنواع TypeScript مع React 19 (No overload matches this call)
const SafeWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebView> }
>;

const COMMON =
  'function post(o){window.ReactNativeWebView.postMessage(JSON.stringify(o));}' +
  "var OK=(typeof L!=='undefined'); if(!OK){post({type:'error'});}" +
  "function pin(txt,color){return L.divIcon({className:'',html:'<div class=\"pin\" style=\"background:'+color+'\">'+txt+'</div>',iconSize:[30,30],iconAnchor:[15,15]});}" +
  "function tiles(m){L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m);}";

const pickerHtml = (c: LatLng, sel?: LatLng | null, zoom = 12) =>
  HEAD +
  COMMON +
  `if(OK){var c=${JSON.stringify(c)},s=${JSON.stringify(sel ?? null)};` +
  `var m=L.map('map').setView([c.lat,c.lng],${zoom});tiles(m);var mk=null;` +
  `function setM(ll){if(mk)mk.setLatLng(ll);else mk=L.marker(ll,{icon:pin('✓','#F5A623')}).addTo(m);}` +
  `if(s)setM([s.lat,s.lng]);` +
  `m.on('click',function(e){setM(e.latlng);post({type:'pick',lat:e.latlng.lat,lng:e.latlng.lng});});}` +
  TAIL;

const trackHtml = (p: LatLng, d: LatLng) =>
  HEAD +
  COMMON +
  `if(OK){var P=${JSON.stringify(p)},D=${JSON.stringify(d)};var m=L.map('map');tiles(m);` +
  `if(P.lat===D.lat&&P.lng===D.lng){m.setView([P.lat,P.lng],14);}else{m.fitBounds([[P.lat,P.lng],[D.lat,D.lng]],{padding:[60,60]});}` +
  `L.marker([P.lat,P.lng],{icon:pin('A','#111C32')}).addTo(m);L.marker([D.lat,D.lng],{icon:pin('B','#20B486')}).addTo(m);` +
  `L.polyline([[P.lat,P.lng],[D.lat,D.lng]],{color:'#111C32',weight:3,opacity:.5,dashArray:'6 8'}).addTo(m);` +
  `var cm=null;window.update=function(c){if(!c){if(cm){m.removeLayer(cm);cm=null;}return;}` +
  `if(cm)cm.setLatLng([c.lat,c.lng]);else cm=L.marker([c.lat,c.lng],{icon:pin('🚚','#F5A623'),zIndexOffset:1000}).addTo(m);};}` +
  TAIL;

type MapState = 'loading' | 'ready' | 'error';

/** نافذة كاملة لتحديد موقع على الخريطة أثناء إدخال بيانات الموقع (البند 10) */
export function MapPickerModal({
  visible,
  initial,
  selected,
  title,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  initial: LatLng;
  selected?: LatLng;
  title: string;
  onConfirm: (p: LatLng) => void;
  onClose: () => void;
}) {
  const [picked, setPicked] = useState<LatLng | null>(selected ?? null);
  const [state, setState] = useState<MapState>('loading');
  const [key, setKey] = useState(0);
  useEffect(() => {
    if (visible) {
      setPicked(selected ?? null);
      setState('loading');
    }
  }, [visible]);
  const html = useMemo(
    () => pickerHtml(initial, selected, selected ? 14 : 12),
    [initial.lat, initial.lng, selected?.lat, selected?.lng, key, visible],
  );

  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m.type === 'pick') setPicked({ lat: m.lat, lng: m.lng });
      if (m.type === 'error') setState('error');
    } catch {}
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.cloud }}>
        <View
          style={{ flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 16 }}
        >
          <Pressable onPress={onClose} hitSlop={12}>
            <Feather name="x" size={24} color={colors.navy} />
          </Pressable>
          <Text variant="h3" style={{ flex: 1, textAlign: 'center' }}>
            {title}
          </Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={{ flex: 1 }}>
          {state === 'error' ? (
            <ErrorState
              text="تعذر تحميل الخريطة. تأكد من اتصالك بالإنترنت."
              onRetry={() => {
                setState('loading');
                setKey((k) => k + 1);
              }}
            />
          ) : (
            <>
              <SafeWebView
                key={key}
                originWhitelist={['*']}
                source={{ html, baseUrl: 'https://localhost' }}
                javaScriptEnabled
                onMessage={onMessage}
                onLoadEnd={() => setState((s) => (s === 'loading' ? 'ready' : s))}
                onError={() => setState('error')}
                onHttpError={() => setState('error')}
              />
              {state === 'loading' && (
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: colors.cloud,
                  }}
                >
                  <Loading label="جاري تحميل الخريطة..." />
                </View>
              )}
            </>
          )}
        </View>
        <View
          style={{
            padding: 16,
            backgroundColor: colors.white,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          <Text
            variant="small"
            color={colors.gray}
            style={{ marginBottom: 10, textAlign: 'center' }}
          >
            {picked
              ? 'تم تحديد الموقع. يمكنك الضغط على مكان آخر لتغييره.'
              : 'اضغط على الخريطة لتحديد الموقع المطلوب'}
          </Text>
          <Button
            title="تأكيد الموقع"
            disabled={!picked}
            onPress={() => picked && onConfirm(picked)}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

/** خريطة التتبع (محاكاة): الاستلام A، التسليم B، المندوب بعلامة مختلفة (البند 9 و10) */
export function TrackMap({
  pickup,
  dropoff,
  courier,
}: {
  pickup: LatLng;
  dropoff: LatLng;
  courier: LatLng | null;
}) {
  const ref = useRef<WebView>(null);
  const [state, setState] = useState<MapState>('loading');
  const [key, setKey] = useState(0);
  const html = useMemo(
    () => trackHtml(pickup, dropoff),
    [pickup.lat, pickup.lng, dropoff.lat, dropoff.lng, key],
  );

  useEffect(() => {
    if (state === 'ready')
      ref.current?.injectJavaScript(
        `window.update&&window.update(${JSON.stringify(courier)});true;`,
      );
  }, [courier?.lat, courier?.lng, state]);

  if (state === 'error')
    return (
      <ErrorState
        text="تعذر تحميل الخريطة. تأكد من اتصالك بالإنترنت."
        onRetry={() => {
          setState('loading');
          setKey((k) => k + 1);
        }}
      />
    );
  return (
    <View style={{ flex: 1 }}>
      <SafeWebView
        key={key}
        ref={ref}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://localhost' }}
        javaScriptEnabled
        onMessage={(e) => {
          try {
            if (JSON.parse(e.nativeEvent.data).type === 'error') setState('error');
          } catch {}
        }}
        onLoadEnd={() => setState((s) => (s === 'loading' ? 'ready' : s))}
        onError={() => setState('error')}
        onHttpError={() => setState('error')}
      />
      {state === 'loading' && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colors.cloud,
          }}
        >
          <Loading label="جاري تحميل الخريطة..." />
        </View>
      )}
    </View>
  );
}
