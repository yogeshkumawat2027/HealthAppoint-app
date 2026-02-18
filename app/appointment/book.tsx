import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { doctorAPI, appointmentAPI } from '@/utils/api';

export default function BookAppointment() {
  const { doctorId } = useLocalSearchParams();
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    fetchDoctor();
    setDefaultDate();
  }, []);

  const setDefaultDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow);
  };

  const fetchDoctor = async () => {
    try {
      const response = await doctorAPI.getDoctorById(doctorId as string);
      setDoctor(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load doctor details');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const generateDates = () => {
    const dates = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const generateTimeSlots = () => {
    if (!doctor?.startTime || !doctor?.endTime) return [];
    
    const slots = [];
    const [startHour, startMin] = doctor.startTime.split(':').map(Number);
    const [endHour, endMin] = doctor.endTime.split(':').map(Number);
    
    let currentHour = startHour;
    let currentMin = startMin;
    
    while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
      const hour = currentHour.toString().padStart(2, '0');
      const min = currentMin.toString().padStart(2, '0');
      slots.push(`${hour}:${min}`);
      
      currentMin += doctor.slotDuration || 30;
      if (currentMin >= 60) {
        currentHour += Math.floor(currentMin / 60);
        currentMin = currentMin % 60;
      }
    }
    
    return slots;
  };

  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedSlot) {
      Alert.alert('Error', 'Please select date and time');
      return;
    }

    setBooking(true);
    try {
      await appointmentAPI.bookAppointment({
        doctorId: doctorId as string,
        appointmentDate: selectedDate.toISOString(),
        slotTime: selectedSlot,
      });
      
      Alert.alert(
        'Success',
        'Appointment booked successfully! Wait for doctor confirmation.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00897B" />
      </View>
    );
  }

  const dates = generateDates();
  const timeSlots = generateTimeSlots();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Appointment</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.doctorCard}>
          <View style={styles.doctorHeader}>
            <View style={styles.doctorAvatar}>
              <Ionicons name="medical" size={32} color="#006db0" />
            </View>
            <View style={styles.doctorInfo}>
              <Text style={styles.doctorName}>{doctor?.fullName}</Text>
              <Text style={styles.doctorSpecialization}>{doctor?.specialization}</Text>
              <Text style={styles.doctorFee}>₹{doctor?.appointmentFee}</Text>
            </View>
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
            {dates.map((date, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dateCard,
                  selectedDate?.toDateString() === date.toDateString() && styles.dateCardSelected,
                ]}
                onPress={() => setSelectedDate(date)}
              >
                <Text
                  style={[
                    styles.dateDay,
                    selectedDate?.toDateString() === date.toDateString() && styles.dateTextSelected,
                  ]}
                >
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}
                </Text>
                <Text
                  style={[
                    styles.dateNumber,
                    selectedDate?.toDateString() === date.toDateString() && styles.dateTextSelected,
                  ]}
                >
                  {date.getDate()}
                </Text>
                <Text
                  style={[
                    styles.dateMonth,
                    selectedDate?.toDateString() === date.toDateString() && styles.dateTextSelected,
                  ]}
                >
                  {date.toLocaleDateString('en-US', { month: 'short' })}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Time</Text>
          <View style={styles.slotGrid}>
            {timeSlots.map((slot, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.slotCard,
                  selectedSlot === slot && styles.slotCardSelected,
                ]}
                onPress={() => setSelectedSlot(slot)}
              >
                <Text
                  style={[
                    styles.slotText,
                    selectedSlot === slot && styles.slotTextSelected,
                  ]}
                >
                  {slot}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Button
          title="Confirm Booking"
          onPress={handleBookAppointment}
          loading={booking}
          style={styles.bookButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F8FF',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F0F8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  content: {
    padding: 24,
  },
  doctorCard: {
    marginBottom: 24,
  },
  doctorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doctorInfo: {
    marginLeft: 16,
    flex: 1,
  },
  doctorName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  doctorSpecialization: {
    fontSize: 14,
    color: '#006db0',
    marginBottom: 4,
  },
  doctorFee: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  dateScroll: {
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  dateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 80,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  dateCardSelected: {
    backgroundColor: '#006db0',
    borderColor: '#006db0',
  },
  dateDay: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  dateNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginVertical: 4,
  },
  dateMonth: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  dateTextSelected: {
    color: '#FFFFFF',
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  slotCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  slotCardSelected: {
    backgroundColor: '#006db0',
    borderColor: '#006db0',
  },
  slotText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  slotTextSelected: {
    color: '#FFFFFF',
  },
  bookButton: {
    marginTop: 8,
  },
});
