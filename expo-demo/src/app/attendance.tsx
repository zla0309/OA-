import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert, Platform, ActivityIndicator, Modal, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import NavHeader from '../components/NavHeader';
import { useStore } from '../store/useStore';
import { request, BASE_URL } from '../utils/request';

// High-Fidelity Address Locations for simulated Gaode Map Selection
const MOCK_LOCATIONS = [
  { name: '我当前所在的定位位置', lat: 38.8595, lng: 115.4975, address: '保定虎振计工学院 (当前定位)' },
  { name: '智能OA 望京SOHO T3研发总部', lat: 39.99282, lng: 116.46747, address: '北京市朝阳区望京街10号望京SOHO' },
  { name: '智能OA 阿里绿地中心研发部', lat: 39.99512, lng: 116.47123, address: '北京市朝阳区望京东园四区绿地中心' },
  { name: '智能OA 融科望京中心分部', lat: 39.98921, lng: 116.46382, address: '北京市朝阳区望京阜通东大街融科望京中心' },
  { name: '智能OA 腾讯北京总部大楼', lat: 40.04018, lng: 116.27361, address: '北京市海淀区东北旺东路腾讯北京总部' },
  { name: '智能OA 环球金融中心总部', lat: 31.23456, lng: 121.50678, address: '上海市浦东新区世纪大道环球金融中心' },
  { name: '智能OA 腾讯大厦总部', lat: 22.54312, lng: 113.93876, address: '深圳市南山区深南大道腾讯大厦' }
];

// Haversine formula to compute distance in meters
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371e3; // Earth radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in meters
};

export default function AttendanceScreen() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { punchStatus, setPunchStatus, user } = useStore();
  const [todayRecord, setTodayRecord] = useState<any>(null);
  const [stats, setStats] = useState<any>({ normal: 0, late: 0, earlyLeave: 0, absent: 0 });
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [punching, setPunching] = useState(false);

  // Position States
  const [userLoc, setUserLoc] = useState({ lat: 38.8595, lng: 115.4975, address: '保定虎振计工学院 (当前定位)' });
  const [companyLoc, setCompanyLoc] = useState({ lat: 38.8595, lng: 115.4975, name: '当前定位位置 (已设为公司)', address: '保定虎振计工学院' });
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [geofenceLimit, setGeofenceLimit] = useState(300); // Dynamic Geofence Range, defaults to 300 meters
  const [searchResults, setSearchResults] = useState<any[]>(MOCK_LOCATIONS);
  const mapInstanceRef = React.useRef<any>(null);
  const companyMarkerRef = React.useRef<any>(null);
  const rangeCircleRef = React.useRef<any>(null);

  // Load Leaflet and Mount Map with keyless Gaode Tiles (web only)
  useEffect(() => {
    if (Platform.OS !== 'web' || !isPickerOpen) return;

    let isMounted = true;

    const initMap = () => {
      if (!isMounted) return;
      
      const L = (window as any).L;
      if (!L) return;

      // Ensure Leaflet container exists and is empty before mounting to avoid double-init errors!
      const container = document.getElementById('amap-container');
      if (!container) return;
      container.innerHTML = ''; 

      // 1. Initialize Map centered at current company coordinates
      const map = L.map('amap-container').setView([companyLoc.lat, companyLoc.lng], 15);
      mapInstanceRef.current = map;

      // 2. Load beautiful Gaode Map tiles without requiring any API keys!
      L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}', {
        subdomains: ["1", "2", "3", "4"],
        maxZoom: 18,
        minZoom: 3,
      }).addTo(map);

      // 3. Add dynamic geofence radius circle
      const circle = L.circle([companyLoc.lat, companyLoc.lng], {
        radius: geofenceLimit,
        color: '#3b82f6',
        fillColor: '#3b82f6',
        fillOpacity: 0.25,
        weight: 2
      }).addTo(map);
      rangeCircleRef.current = circle;

      // 4. Add User GPS Pin ("我在此处")
      const userIcon = L.divIcon({
        className: 'user-marker-icon',
        html: `
          <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
            <div style="width: 14px; height: 14px; background: #10b981; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 0 8px rgba(16,185,129,0.8);"></div>
            <span style="font-size: 10px; font-weight: 600; color: #065f46; background: rgba(209,250,229,0.95); border: 1px solid #10b981; padding: 2px 6px; border-radius: 4px; margin-top: 4px; white-space: nowrap; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">我在此处</span>
          </div>
        `,
        iconSize: [80, 40],
        iconAnchor: [40, 7]
      });
      L.marker([userLoc.lat, userLoc.lng], { icon: userIcon }).addTo(map);

      // 5. Add Company Center Pin ("公司位置", Draggable!)
      const companyIcon = L.divIcon({
        className: 'company-marker-icon',
        html: `
          <div style="display: flex; flex-direction: column; align-items: center; cursor: move;">
            <div style="font-size: 28px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">📍</div>
            <span style="font-size: 10px; font-weight: 600; color: #991b1b; background: rgba(254,226,226,0.95); border: 1px solid #ef4444; padding: 2px 6px; border-radius: 4px; margin-top: -2px; white-space: nowrap; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">公司位置(可拖拽)</span>
          </div>
        `,
        iconSize: [120, 60],
        iconAnchor: [60, 28]
      });
      
      const companyMarker = L.marker([companyLoc.lat, companyLoc.lng], {
        icon: companyIcon,
        draggable: true
      }).addTo(map);
      companyMarkerRef.current = companyMarker;

      // 6. Update coordinates in real-time when Company Marker is dragged!
      companyMarker.on('drag', (e: any) => {
        const latlng = companyMarker.getLatLng();
        circle.setLatLng(latlng);
        setCompanyLoc((prev: any) => ({
          lat: latlng.lat,
          lng: latlng.lng,
          name: '地图拖拽选定位置',
          address: '正在解析地址...'
        }));
      });

      companyMarker.on('dragend', async (e: any) => {
        const latlng = companyMarker.getLatLng();
        circle.setLatLng(latlng);
        setCompanyLoc((prev: any) => ({
          lat: latlng.lat,
          lng: latlng.lng,
          name: '地图拖拽选定位置',
          address: '正在解析地址...'
        }));
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}&zoom=18&addressdetails=1`);
          if (res.ok) {
            const data = await res.json();
            setCompanyLoc((prev: any) => ({
              ...prev,
              address: data.display_name || `当前坐标: [ 经度: ${latlng.lng.toFixed(5)}, 纬度: ${latlng.lat.toFixed(5)} ]`
            }));
          }
        } catch(err) {}
      });

      // 7. Update coordinates when clicking anywhere on the map!
      map.on('click', async (e: any) => {
        const latlng = e.latlng;
        companyMarker.setLatLng(latlng);
        circle.setLatLng(latlng);
        setCompanyLoc((prev: any) => ({
          lat: latlng.lat,
          lng: latlng.lng,
          name: '地图点击选定位置',
          address: '正在解析地址...'
        }));
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}&zoom=18&addressdetails=1`);
          if (res.ok) {
            const data = await res.json();
            setCompanyLoc((prev: any) => ({
              ...prev,
              address: data.display_name || `当前坐标: [ 经度: ${latlng.lng.toFixed(5)}, 纬度: ${latlng.lat.toFixed(5)} ]`
            }));
          }
        } catch(err) {}
      });
    };

    // Load Leaflet CSS stylesheet dynamically
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Load Leaflet JS library dynamically
    if (!(window as any).L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      script.onload = () => {
        initMap();
      };
      document.head.appendChild(script);
    } else {
      // Delay slightly to ensure container div is fully painted!
      setTimeout(initMap, 200);
    }

    return () => {
      isMounted = false;
    };
  }, [isPickerOpen]);

  // Trigger real POI searches when typing in the search box using open OSM Nominatim service!
  useEffect(() => {
    if (Platform.OS !== 'web' || !isPickerOpen) return;
    
    if (searchText.trim() === '') {
      setSearchResults(MOCK_LOCATIONS);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        // Query free, keyless OpenStreetMap Nominatim geocoding API
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchText)}&limit=6&addressdetails=1`);
        if (res.ok) {
          const data = await res.json();
          const pois = data.map((item: any) => ({
            name: item.display_name.split(',')[0],
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            address: item.display_name
          }));
          setSearchResults(pois);
        }
      } catch (err) {
        console.error('Failed to query OSM Nominatim', err);
      }
    }, 400); // 400ms debounce to avoid excessive requests!

    return () => clearTimeout(delayDebounce);
  }, [searchText, isPickerOpen]);

  // Fetch real browser geolocation if available
  useEffect(() => {
    if (Platform.OS === 'web' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          let realAddress = '保定虎振计工学院 (当前定位)';
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`);
            if (res.ok) {
              const data = await res.json();
              if (data.display_name) realAddress = data.display_name;
            }
          } catch(e) {}

          const loc = {
            lat: latitude,
            lng: longitude,
            address: realAddress
          };
          setUserLoc(loc);
          // Default company center to user's real GPS coordinate!
          setCompanyLoc({
            lat: latitude,
            lng: longitude,
            name: '当前定位位置 (已设为公司)',
            address: realAddress
          });
          // Update MOCK_LOCATIONS first element dynamically
          MOCK_LOCATIONS[0].lat = latitude;
          MOCK_LOCATIONS[0].lng = longitude;
        },
        (error) => {
          console.log('Browser geolocation denied or timeout, using simulated high-precision coordinate.', error);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
  }, []);

  // Synchronize Leaflet Geofence Circle radius in real-time if the limit updates!
  useEffect(() => {
    if (rangeCircleRef.current) {
      rangeCircleRef.current.setRadius(geofenceLimit);
    }
  }, [geofenceLimit]);

  // Dynamically refetch geofence setting from backend when the location picker opens!
  useEffect(() => {
    if (isPickerOpen) {
      const fetchLatestConfig = async () => {
        try {
          const token = useStore.getState().token;
          const headers: any = {};
          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }
          const configRes = await fetch(`${BASE_URL}/api/attendance/config`, { headers });
          if (configRes.ok) {
            const resJson = await configRes.json();
            if (resJson && resJson.code === 200 && resJson.data && resJson.data.geofenceRange) {
              setGeofenceLimit(resJson.data.geofenceRange);
            }
          }
        } catch (err) {
          // Quietly fallback
        }
      };
      fetchLatestConfig();
    }
  }, [isPickerOpen]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Poll latest geofence config every 6 seconds in the background quietly!
    const pollConfig = setInterval(async () => {
      try {
        const token = useStore.getState().token;
        const headers: any = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        const configRes = await fetch(`${BASE_URL}/api/attendance/config`, { headers });
        if (configRes.ok) {
          const resJson = await configRes.json();
          if (resJson && resJson.code === 200 && resJson.data && resJson.data.geofenceRange) {
            setGeofenceLimit(resJson.data.geofenceRange);
          }
        }
      } catch (err) {}
    }, 6000); // Check every 6 seconds for extreme real-time synchronization!

    return () => {
      clearInterval(timer);
      clearInterval(pollConfig);
    };
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch today's status
      const todayRes = await request('/api/attendance/today');
      setTodayRecord(todayRes);
      if (!todayRes) {
        setPunchStatus('未打卡');
      } else if (todayRes.clockIn && !todayRes.clockOut) {
        setPunchStatus('正常');
      } else if (todayRes.clockIn && todayRes.clockOut) {
        setPunchStatus('已下班');
      }

      // 2. Fetch stats
      const statsRes = await request('/api/attendance/stats');
      setStats(statsRes);

      // 3. Fetch past records
      const recordsRes = await request('/api/attendance/records');
      setRecords(recordsRes || []);

      // 4. Fetch dynamic system geofence setting from backend config using a quiet direct fetch to avoid console.error popups!
      try {
        const token = useStore.getState().token;
        const headers: any = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const configRes = await fetch(`${BASE_URL}/api/attendance/config`, { headers });
        if (configRes.ok) {
          const resJson = await configRes.json();
          if (resJson && resJson.code === 200 && resJson.data && resJson.data.geofenceRange) {
            setGeofenceLimit(resJson.data.geofenceRange);
          }
        }
      } catch (configErr) {
        // Quietly fallback to default 300m range, preventing annoying Red Screen overlays!
      }
    } catch (err: any) {
      console.error('Failed to fetch attendance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const distance = getDistance(userLoc.lat, userLoc.lng, companyLoc.lat, companyLoc.lng);

  const handlePunch = async (type: 'CLOCK_IN' | 'CLOCK_OUT') => {
    // Dynamic geofence meters punch limitation check!
    if (distance > geofenceLimit) {
      const distanceStr = distance >= 1000 ? `${(distance / 1000).toFixed(2)} 公里` : `${Math.round(distance)} 米`;
      const warnMsg = `打卡失败：您当前距离考勤中心 ${distanceStr}，已超出 ${geofenceLimit} 米的的打卡考勤范围！`;
      if (Platform.OS === 'web') {
        window.alert(warnMsg);
      } else {
        Alert.alert('无法打卡', warnMsg);
      }
      return;
    }

    setPunching(true);
    try {
      const res = await request('/api/attendance/clock', {
        method: 'POST',
        body: { type }
      });
      const timeStr = currentTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      const typeLabel = type === 'CLOCK_IN' ? '上班' : '下班';
      
      if (Platform.OS === 'web') {
        window.alert(`${typeLabel}打卡成功: ${timeStr}`);
      } else {
        Alert.alert('打卡成功', `${typeLabel}打卡时间: ${timeStr}`);
      }
      
      fetchData();
    } catch (err: any) {
      if (Platform.OS === 'web') {
        window.alert(err.message || '打卡失败');
      } else {
        Alert.alert('打卡失败', err.message || '打卡出错');
      }
    } finally {
      setPunching(false);
    }
  };

  const getDayName = (dateStr: string) => {
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '' : days[d.getDay()];
  };

  const formatDateStr = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${m}/${day}`;
  };

  const formattedTime = currentTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const todayDateStr = currentTime.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });

  // Map status integer to string label
  const statusLabels = ['正常', '迟到', '早退', '缺卡'];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="考勤打卡" actionIcon="settings-outline" />
      
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#10b981" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.date}>{todayDateStr}</Text>
            <Text style={styles.clock}>{formattedTime}</Text>
            <Text style={styles.workTime}>工作时间 09:00 - 18:00</Text>
          </View>

          {/* Real-time Location Range Check Card */}
          <View style={styles.locationCard}>
            <View style={styles.locCardHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="navigate" size={18} color="#10b981" />
                <Text style={styles.locTitle}>考勤打卡定位服务</Text>
              </View>
              {user?.roleName === '管理员' && (
                <TouchableOpacity 
                  style={styles.switchBtn}
                  onPress={() => setIsPickerOpen(true)}
                >
                  <Ionicons name="map-outline" size={14} color="#4f46e5" />
                  <Text style={styles.switchBtnText}>切换公司位置</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.locDetailRow}>
              <View style={styles.locDetailCol}>
                <Text style={styles.locMetaLabel}>当前定位位置：</Text>
                <Text style={styles.locMetaVal} numberOfLines={1}>{userLoc.address}</Text>
              </View>
              <View style={styles.locDetailCol}>
                <Text style={styles.locMetaLabel}>考勤公司中心：</Text>
                <Text style={styles.locMetaVal} numberOfLines={1}>{companyLoc.name}</Text>
              </View>
            </View>

            <View style={styles.distanceBadgeRow}>
              <View style={styles.distanceMetric}>
                <Text style={styles.distanceLabel}>目前距离公司：</Text>
                <Text style={[styles.distanceValue, { color: distance <= geofenceLimit ? '#10b981' : '#ef4444' }]}>
                  {distance >= 1000 ? `${(distance / 1000).toFixed(2)} 公里` : `${Math.round(distance)} 米`}
                </Text>
              </View>
              <View style={[styles.rangeBadge, { backgroundColor: distance <= geofenceLimit ? '#d1fae5' : '#fee2e2' }]}>
                <Ionicons 
                  name={distance <= geofenceLimit ? "checkmark-circle" : "alert-circle"} 
                  size={14} 
                  color={distance <= geofenceLimit ? "#059669" : "#dc2626"} 
                />
                <Text style={[styles.rangeBadgeText, { color: distance <= geofenceLimit ? "#059669" : "#dc2626" }]}>
                  {distance <= geofenceLimit ? '在打卡范围内' : '超出考勤范围'}
                </Text>
              </View>
            </View>
          </View>

          {/* Gaode-Style Location Picker Modal */}
          <Modal
            visible={isPickerOpen}
            animationType="slide"
            transparent
            onRequestClose={() => setIsPickerOpen(false)}
          >
            <View style={styles.pickerOverlay}>
              <View style={styles.pickerContent}>
                <View style={styles.pickerHeader}>
                  <Text style={styles.pickerTitle}>考勤位置切换</Text>
                  <TouchableOpacity onPress={() => setIsPickerOpen(false)}>
                    <Ionicons name="close" size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                {/* Map Search Bar */}
                <View style={styles.searchBox}>
                  <Ionicons name="search" size={18} color="#9ca3af" style={styles.searchIcon} />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="🔍 搜索公司、写字楼或地址..."
                    placeholderTextColor="#9ca3af"
                    value={searchText}
                    onChangeText={setSearchText}
                  />
                  {searchText !== '' && (
                    <TouchableOpacity onPress={() => setSearchText('')}>
                      <Ionicons name="close-circle" size={16} color="#9ca3af" />
                    </TouchableOpacity>
                  )}
                </View>

                {/* High-Fidelity Animated Map / Real Gaode Map */}
                <View style={styles.mapVisualizer}>
                  {Platform.OS === 'web' ? (
                    <View style={{ width: '100%', height: '100%', position: 'relative' }}>
                      <View 
                        nativeID="amap-container" 
                        style={{ width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden' }} 
                        {...({ id: 'amap-container' } as any)} 
                      />
                      
                      {/* Floating bottom-left reset to 0m (my location) button */}
                      <TouchableOpacity 
                        style={styles.mapResetButton}
                        activeOpacity={0.8}
                        onPress={() => {
                          // 1. Set company location exactly to user GPS location
                          setCompanyLoc({
                            lat: userLoc.lat,
                            lng: userLoc.lng,
                            name: '当前定位位置 (已设为公司)',
                            address: userLoc.address
                          });
                          
                          // 2. Pan Leaflet Map to center on user location and move markers
                          if (mapInstanceRef.current && (window as any).L) {
                            const map = mapInstanceRef.current;
                            const pos = [userLoc.lat, userLoc.lng];
                            map.setView(pos, 15);
                            if (companyMarkerRef.current) {
                              companyMarkerRef.current.setLatLng(pos);
                            }
                            if (rangeCircleRef.current) {
                              rangeCircleRef.current.setLatLng(pos);
                            }
                          }
                        }}
                      >
                        <Ionicons name="locate" size={16} color="#fff" />
                        <Text style={styles.mapResetButtonText}>归零 (当前定位)</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <>
                      {/* Grid overlay */}
                      <View style={styles.mapGridLineH} />
                      <View style={styles.mapGridLineH2} />
                      <View style={styles.mapGridLineV} />
                      <View style={styles.mapGridLineV2} />
                      
                      {/* Compass/Gps button */}
                      <View style={styles.mapCompass}>
                        <Ionicons name="compass-outline" size={18} color="#4b5563" />
                      </View>

                      {/* Range Limit Circle around Company */}
                      <View style={[
                        styles.rangeIndicatorCircle,
                        {
                          left: distance === 0 ? '21%' : (distance > 2000 ? '60%' : '40%'),
                          top: distance === 0 ? '51%' : (distance > 2000 ? '16%' : '31%')
                        }
                      ]} />

                      {/* My Position Node */}
                      <View style={[styles.userPulseNode, { left: '30%', top: '60%' }]}>
                        <View style={styles.pulseRing} />
                        <View style={styles.pulseCenter} />
                        <Text style={styles.nodeLabel}>我在此处</Text>
                      </View>

                      {/* Company Location Pin */}
                      <View style={[
                        styles.companyMarkerNode,
                        {
                          left: distance === 0 ? '30%' : (distance > 2000 ? '70%' : '50%'),
                          top: distance === 0 ? '60%' : (distance > 2000 ? '25%' : '40%')
                        }
                      ]}>
                        <Ionicons name="location" size={36} color="#ef4444" style={styles.pinIcon} />
                        <Text style={styles.nodeLabelRed}>公司位置</Text>
                      </View>

                      {/* Connecting dotted line & distance bubble */}
                      {distance > 0 && (
                        <View style={[
                          styles.connectingLine,
                          {
                            width: distance > 2000 ? '45%' : '26%',
                            left: '33%',
                            top: distance > 2000 ? '35%' : '49%',
                            transform: [{ rotate: distance > 2000 ? '-37deg' : '-24deg' }]
                          }
                        ]}>
                          <View style={styles.dottedLine} />
                          <View style={styles.midDistanceBadge}>
                            <Text style={styles.midDistanceText}>
                              {distance >= 1000 ? `${(distance / 1000).toFixed(1)}公里` : `${Math.round(distance)}米`}
                            </Text>
                          </View>
                        </View>
                      )}
                    </>
                  )}
                </View>

                {/* Hot Address / Selected list */}
                <Text style={styles.listSectionTitle}>附近热点写字楼 & 地址推荐</Text>
                <ScrollView showsVerticalScrollIndicator={false} style={styles.addressList}>
                  {(() => {
                    const baseList = [...searchResults];
                    
                    // Update the user's current location dynamically in the first item
                    if (baseList.length > 0 && baseList[0].name === '我当前所在的定位位置') {
                      baseList[0].lat = userLoc.lat;
                      baseList[0].lng = userLoc.lng;
                      baseList[0].address = userLoc.address;
                    }

                    if (baseList.length === 0) {
                      return (
                        <View style={{ padding: 30, alignItems: 'center' }}>
                          <Text style={{ color: '#9ca3af' }}>未找到匹配的打卡地址</Text>
                        </View>
                      );
                    }

                    // Build displayList: first is User GPS, second is Red Pin, then other results!
                    const displayList: any[] = [];
                    
                    // 1. First Item: User Current GPS Position
                    displayList.push(baseList[0]);

                    // 2. Second Item: Red Marker Chosen/Dragged Position
                    const redMarkerDist = getDistance(userLoc.lat, userLoc.lng, companyLoc.lat, companyLoc.lng);
                    const isRedMarkerSelected = companyLoc.name === '公司位置' || 
                                                companyLoc.name === '地图选定/拖拽的公司位置' ||
                                                companyLoc.name === '地图拖拽选定位置' || 
                                                companyLoc.name === '地图点击选定位置';
                    displayList.push({
                      isRedMarker: true,
                      isSelected: isRedMarkerSelected,
                      name: '公司位置',
                      lat: companyLoc.lat,
                      lng: companyLoc.lng,
                      address: companyLoc.address || `当前坐标: [ 经度: ${companyLoc.lng.toFixed(5)}, 纬度: ${companyLoc.lat.toFixed(5)} ]`,
                      locDist: redMarkerDist
                    });

                    // 3. Other items
                    for (let j = 1; j < baseList.length; j++) {
                      displayList.push(baseList[j]);
                    }

                    return displayList.map((loc, i) => {
                      // Check active state
                      const isSelected = loc.isRedMarker 
                        ? loc.isSelected 
                        : (companyLoc.name === loc.name && !isRedMarkerSelected);
                      
                      const locDist = loc.isRedMarker 
                        ? loc.locDist 
                        : getDistance(userLoc.lat, userLoc.lng, loc.lat, loc.lng);
                      
                      return (
                        <TouchableOpacity
                          key={i}
                          style={[styles.addressItem, isSelected && styles.addressItemActive]}
                          onPress={() => {
                            setCompanyLoc({
                              lat: loc.lat,
                              lng: loc.lng,
                              name: loc.isRedMarker ? '公司位置' : loc.name,
                              address: loc.address
                            });
                            setIsPickerOpen(false);
                            setSearchText('');
                            
                            const newDist = getDistance(userLoc.lat, userLoc.lng, loc.lat, loc.lng);
                            const newDistStr = newDist >= 1000 ? `${(newDist / 1000).toFixed(2)} 公里` : `${Math.round(newDist)} 米`;
                            
                            const successMsg = `已将考勤公司切换至：\n${loc.isRedMarker ? '公司位置' : loc.name}\n目前距离为：${newDistStr}`;
                            if (Platform.OS === 'web') {
                              window.alert(successMsg);
                            } else {
                              Alert.alert('切换成功', successMsg);
                            }
                          }}
                        >
                          <View style={styles.addressItemLeft}>
                            {loc.isRedMarker ? (
                              <Ionicons 
                                name="location" 
                                size={22} 
                                color="#ef4444" 
                              />
                            ) : (
                              <Ionicons 
                                name={i === 0 ? "locate" : "business"} 
                                size={20} 
                                color={isSelected ? "#4f46e5" : "#9ca3af"} 
                              />
                            )}
                            <View style={{ flex: 1 }}>
                              <Text style={[
                                styles.addressName, 
                                isSelected && styles.addressNameActive, 
                                loc.isRedMarker && { color: '#dc2626' }
                              ]}>
                                {loc.name}
                              </Text>
                              <Text style={styles.addressDesc} numberOfLines={1}>
                                {loc.address}
                              </Text>
                            </View>
                          </View>
                          
                          <View style={styles.addressItemRight}>
                            <Text style={[styles.addressDistanceText, { color: locDist <= geofenceLimit ? '#10b981' : '#6b7280' }]}>
                              {locDist >= 1000 ? `${(locDist / 1000).toFixed(1)}km` : `${Math.round(locDist)}m`}
                            </Text>
                            <View style={[
                              styles.addressStatusPill, 
                              { backgroundColor: locDist <= geofenceLimit ? '#e6f4ea' : '#f1f3f4' }
                            ]}>
                              <Text style={{ 
                                fontSize: 10, 
                                color: locDist <= geofenceLimit ? '#137333' : '#5f6368',
                                fontWeight: '500'
                              }}>
                                {locDist <= geofenceLimit ? '范围内' : '超出'}
                              </Text>
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    });
                  })()}
                </ScrollView>
              </View>
            </View>
          </Modal>

          <View style={styles.statusBox}>
            <View style={styles.statusItem}>
              <Text style={styles.siLabel}>上班打卡</Text>
              <Text style={styles.siTime}>{todayRecord?.clockIn ? todayRecord.clockIn.substring(0, 5) : '--:--'}</Text>
              <Text style={[styles.siStatus, todayRecord?.clockIn ? { color: '#10b981' } : {}]}>
                {todayRecord?.clockIn ? (todayRecord.status === 1 ? '迟到' : '正常') : '未打卡'}
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.siLabel}>下班打卡</Text>
              <Text style={styles.siTime}>{todayRecord?.clockOut ? todayRecord.clockOut.substring(0, 5) : '--:--'}</Text>
              <Text style={[styles.siStatus, todayRecord?.clockOut ? { color: '#10b981' } : {}]}>
                {todayRecord?.clockOut ? (todayRecord.status === 2 ? '早退' : '正常') : '未打卡'}
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.siLabel}>工作时长</Text>
              <Text style={styles.siTime}>{todayRecord?.workHours ? `${todayRecord.workHours}h` : '--:--'}</Text>
              <Text style={styles.siStatus}>{punchStatus === '已下班' ? '已结束' : '进行中'}</Text>
            </View>
          </View>

          <View style={styles.punchBox}>
            {punching ? (
              <ActivityIndicator size="large" color="#10b981" />
            ) : (
              <>
                <TouchableOpacity 
                  style={[styles.punchBtn, { backgroundColor: '#10b981' }, todayRecord?.clockIn ? { opacity: 0.5 } : {}]} 
                  disabled={!!todayRecord?.clockIn}
                  onPress={() => handlePunch('CLOCK_IN')}
                >
                  <Ionicons name="checkmark" size={24} color="#fff" />
                  <Text style={styles.punchText}>{todayRecord?.clockIn ? '已签到' : '上班打卡'}</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.punchBtn, { backgroundColor: punchStatus === '已下班' ? '#9ca3af' : '#f59e0b' }]}
                  onPress={() => handlePunch('CLOCK_OUT')}
                  disabled={!todayRecord?.clockIn || punchStatus === '已下班'}
                >
                  <Ionicons name="time-outline" size={24} color="#fff" />
                  <Text style={styles.punchText}>{punchStatus === '已下班' ? '已下班' : '下班打卡'}</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <Text style={styles.sectionTitle}>本月统计</Text>
          <View style={styles.statsBox}>
            <View style={styles.statCard}>
              <Text style={styles.scVal}>{stats.normal + stats.late + stats.earlyLeave}</Text>
              <Text style={styles.scLabel}>出勤天数</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.scVal, { color: '#ef4444' }]}>{stats.late}</Text>
              <Text style={styles.scLabel}>迟到次数</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.scVal, { color: '#f59e0b' }]}>{stats.earlyLeave}</Text>
              <Text style={styles.scLabel}>早退次数</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>打卡记录</Text>
          <View style={styles.recordsBox}>
            {records.length === 0 ? (
              <View style={{ padding: 20, backgroundColor: '#fff', alignItems: 'center' }}>
                <Text style={{ color: '#9ca3af' }}>暂无打卡记录</Text>
              </View>
            ) : (
              records.slice(0, 10).map((r, index) => {
                const dateText = `${formatDateStr(r.date)} ${getDayName(r.date)}`;
                const timeText = `${r.clockIn ? r.clockIn.substring(0, 5) : '--:--'} - ${r.clockOut ? r.clockOut.substring(0, 5) : '--:--'}`;
                const statusColor = r.status === 0 ? '#10b981' : r.status === 3 ? '#ef4444' : '#f59e0b';
                
                return (
                  <RecordRow 
                    key={r.id || index} 
                    date={dateText} 
                    val={timeText} 
                    statusText={statusLabels[r.status] || '正常'} 
                    statusColor={statusColor}
                  />
                );
              })
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function RecordRow({ date, val, statusText, statusColor }: { date: string, val: string, statusText: string, statusColor: string }) {
  return (
    <View style={styles.recordRow}>
      <View>
        <Text style={styles.rrLabel}>{date}</Text>
        <Text style={styles.rrVal}>{val}</Text>
      </View>
      <Tag statusText={statusText} color={statusColor} />
    </View>
  );
}

function Tag({ statusText, color }: { statusText: string, color: string }) {
  return (
    <View style={{ backgroundColor: color + '15', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, justifyContent: 'center' }}>
      <Text style={{ color, fontSize: 11, fontWeight: '500' }}>{statusText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#10b981',
    padding: 20,
    alignItems: 'center',
  },
  date: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  clock: {
    fontSize: 48,
    fontWeight: '700',
    color: '#fff',
    marginVertical: 4,
  },
  workTime: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  statusBox: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  statusItem: {
    alignItems: 'center',
  },
  siLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
  },
  siTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  siStatus: {
    fontSize: 11,
    marginTop: 2,
    color: '#9ca3af',
  },
  punchBox: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginVertical: 24,
  },
  punchBtn: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 15,
    elevation: 4,
  },
  punchText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  statsBox: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  scVal: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4f46e5',
  },
  scLabel: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 4,
  },
  recordsBox: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 10,
    overflow: 'hidden',
  },
  recordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    alignItems: 'center'
  },
  rrLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  rrVal: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1f2937',
  },
  locationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  locCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingBottom: 10,
    marginBottom: 10,
  },
  locTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
  },
  switchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#eef2ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  switchBtnText: {
    fontSize: 11,
    color: '#4f46e5',
    fontWeight: '600',
  },
  locDetailRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  locDetailCol: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 8,
    borderRadius: 8,
  },
  locMetaLabel: {
    fontSize: 10,
    color: '#9ca3af',
    marginBottom: 2,
  },
  locMetaVal: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  distanceBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 8,
  },
  distanceMetric: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  distanceValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  rangeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  rangeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  pickerContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '92%',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    height: 32,
    fontSize: 14,
    color: '#1f2937',
    padding: 0,
  },
  mapVisualizer: {
    height: 180,
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#bbdefb',
    marginBottom: 12,
  },
  mapGridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '33%',
    height: 1,
    backgroundColor: '#d0e8fc',
  },
  mapGridLineH2: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '66%',
    height: 1,
    backgroundColor: '#d0e8fc',
  },
  mapGridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '33%',
    width: 1,
    backgroundColor: '#d0e8fc',
  },
  mapGridLineV2: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '66%',
    width: 1,
    backgroundColor: '#d0e8fc',
  },
  mapCompass: {
    position: 'absolute',
    right: 12,
    top: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 2,
  },
  rangeIndicatorCircle: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    borderStyle: 'dashed',
  },
  userPulseNode: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(37, 99, 235, 0.25)',
    position: 'absolute',
  },
  pulseCenter: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2563eb',
    borderWidth: 2,
    borderColor: '#fff',
  },
  companyMarkerNode: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinIcon: {
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
  nodeLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#2563eb',
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    marginTop: 4,
  },
  nodeLabelRed: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#dc2626',
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    marginTop: 2,
  },
  connectingLine: {
    position: 'absolute',
    height: 12,
    justifyContent: 'center',
  },
  dottedLine: {
    flex: 1,
    borderBottomWidth: 1.5,
    borderBottomColor: '#4b5563',
    borderStyle: 'dashed',
    width: '100%',
  },
  midDistanceBadge: {
    position: 'absolute',
    left: '25%',
    right: '25%',
    top: -6,
    backgroundColor: '#374151',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  midDistanceText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: 'bold',
  },
  listSectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#4b5563',
    marginBottom: 8,
  },
  addressList: {
    flex: 1,
    marginBottom: 16,
  },
  addressItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    borderRadius: 8,
  },
  addressItemActive: {
    backgroundColor: '#f5f3ff',
  },
  addressItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  addressName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  addressNameActive: {
    color: '#4f46e5',
    fontWeight: 'bold',
  },
  addressDesc: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },
  addressItemRight: {
    alignItems: 'flex-end',
    gap: 4,
    marginLeft: 12,
  },
  addressDistanceText: {
    fontSize: 12,
    fontWeight: '600',
  },
  addressStatusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  mapResetButton: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1000,
  },
  mapResetButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  }
});
