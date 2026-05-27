import React, { useState, useEffect } from "react";
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    ScrollView,
    Modal,
    FlatList
} from "react-native";
import MainView from "../components/MainView";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { logout } from "../redux/authSlice";
import {
    getPcnsThunk,
    getClientsThunk,
    punchInThunk,
    getClinicsByPcnThunk,
    storePunchInThunk,
    getReportsThunk,
    resetPunchState
} from "../redux/attendanceSlice";

export const PunchIn = () => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.auth);
    const { clinics, reports, pcns, clients, loading, error } = useAppSelector(state => state.attendance);

    const [dateTime, setDateTime] = useState("");
    const [pcnName, setPcnName] = useState("");
    const [pcnId, setPcnId] = useState(null);
    const [clientName, setClientName] = useState("");

    const [showPcnModal, setShowPcnModal] = useState(false);
    const [showClientModal, setShowClientModal] = useState(false);

    useEffect(() => {
        const updateDateTime = () => {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, "0");
            const day = String(now.getDate()).padStart(2, "0");
            const hours = String(now.getHours()).padStart(2, "0");
            const minutes = String(now.getMinutes()).padStart(2, "0");
            setDateTime(`${year}-${month}-${day} ${hours}:${minutes}`);
        };

        updateDateTime();
        const intervalId = setInterval(updateDateTime, 1000);

        return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
        dispatch(punchInThunk()); 
        dispatch(getPcnsThunk());
        dispatch(getClientsThunk());
    }, [dispatch]);

    useEffect(() => {
        if (pcnId || pcnName) {
            dispatch(getClinicsByPcnThunk({ 
                pcn_id: pcnId || 14 
            }));
        }
    }, [pcnId, pcnName, dispatch]);

    const handlePunch = async (type) => {
        if (!pcnName) {
            Alert.alert("Error", "Please select a PCN.");
            return;
        }
        if (!clientName) {
            Alert.alert("Error", "Please select a Client.");
            return;
        }

        const selectedClinicId = clinics && clinics.length > 0 ? (clinics[0].id || clinics[0].clinic_id) : 59; 

        let formattedDate = dateTime;
        if (formattedDate && formattedDate.length === 16) {
            formattedDate = `${formattedDate}:00`;
        }

        const payload = {
            type: type, // "in" or "out"
            punch_date: formattedDate,
            clinic_id: Number(selectedClinicId),
            location: "22.7027511,75.8707581", 
        };

        if (type === "in") {
            payload.device_type = "mobile";
            payload.device_info = "motorola moto g05 (android 15)";
        }

        try {
            await dispatch(storePunchInThunk(payload)).unwrap();
            
            dispatch(getReportsThunk({
                clinic_id: Number(selectedClinicId)
            }));
            
            Alert.alert("Success", `Punched ${type === "in" ? "In" : "Out"} successfully!`);
        } catch (err) {
            Alert.alert("Error", err || `Failed to punch ${type}`);
        }
    };

    const handleLogout = () => {
        dispatch(logout());
        dispatch(resetPunchState());
    };

    return (
        <MainView>
            {/* Header section */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Punch In System</Text>
                    {user?.email ? (
                        <Text style={styles.userSub}>Logged in: {user.email}</Text>
                    ) : null}
                </View>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <ScrollView 
            style={styles.container} 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            >
                
                {/* Current Session / Selection Card */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Current Session</Text>
                    <Text style={styles.dateTimeText}>Session Date: {dateTime}</Text>


                    {/* PCN Dropdown */}
                    <View style={styles.row}>
                        <Text style={styles.label}>PCN Name</Text>
                        <TouchableOpacity 
                            style={styles.dropdownTrigger}
                            onPress={() => setShowPcnModal(true)}
                        >
                            <Text style={pcnName ? styles.dropdownSelectedText : styles.dropdownPlaceholder}>
                                {pcnName || "Select PCN"}
                            </Text>
                            <Text style={styles.arrowIcon}>▼</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Client Dropdown */}
                    <View style={styles.row}>
                        <Text style={styles.label}>Client Name</Text>
                        <TouchableOpacity 
                            style={styles.dropdownTrigger}
                            onPress={() => setShowClientModal(true)}
                        >
                            <Text style={clientName ? styles.dropdownSelectedText : styles.dropdownPlaceholder}>
                                {clientName || "Select Client"}
                            </Text>
                            <Text style={styles.arrowIcon}>▼</Text>
                        </TouchableOpacity>
                    </View>

                    {loading && <ActivityIndicator size="small" color="#FAA307" style={styles.loader} />}

                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <View style={styles.actionsRow}>
                        <TouchableOpacity 
                            style={[styles.actionBtn, styles.punchInBtn]} 
                            onPress={() => handlePunch("in")}
                        >
                            <Text style={styles.actionBtnText}>Punch In</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={[styles.actionBtn, styles.punchOutBtn]} 
                            onPress={() => handlePunch("out")}
                        >
                            <Text style={styles.actionBtnText}>Punch Out</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Attendance Logs ({reports?.length || 0})</Text>
                    {reports && reports.length > 0 ? (
                        <View style={styles.listContainer}>
                            {reports.map((item, index) => (
                                <View key={index.toString()} style={styles.reportItem}>
                                    <View style={styles.reportHeader}>
                                        <Text style={styles.reportClinic}>
                                            {item.clinic || item.pcn_name || pcnName || "N/A"}
                                        </Text>
                                          {item.leave_status &&  <Text style={styles.leaveBadge}>
                                                ON LEAVE{item.leave_type ? ` (${item.leave_type})` : ""}
                                            </Text>}
                                      
                                    </View>
                                    
                                    <View style={styles.reportDetailsRow}>
                                        <View style={styles.detailCol}>
                                            <Text style={styles.detailLabel}>Date</Text>
                                            <Text style={styles.detailValue}>{item.date || "N/A"} ({item.day || "N/A"})</Text>
                                        </View>
                                        
                                        <View style={styles.detailCol}>
                                            <Text style={styles.detailLabel}>Punch In</Text>
                                            <Text style={styles.punchTimeIn}>{item.in_time || "--:--"}</Text>
                                        </View>
                                        
                                        <View style={styles.detailCol}>
                                            <Text style={styles.detailLabel}>Punch Out</Text>
                                            <Text style={styles.punchTimeOut}>{item.out_time || "--:--"}</Text>
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.noDataText}>No punch logs recorded yet. Complete a punch to display logs.</Text>
                    )}
                </View>
            </ScrollView>

            <Modal
                transparent={true}
                visible={showPcnModal}
                animationType="slide"
                statusBarTranslucent
                onRequestClose={() => setShowPcnModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select PCN</Text>
                        <FlatList
                            data={pcns}
                            keyExtractor={(item, index) => index.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity 
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setPcnName(item?.pcn_name || item?.name || (typeof item === 'string' ? item : ""));
                                        setPcnId(item?.id || item?.pcn_id || 14);
                                        setShowPcnModal(false);
                                    }}
                                >
                                    <Text style={styles.modalItemText}>{item?.pcn_name || item?.name || (typeof item === 'string' ? item : "")}</Text>
                                </TouchableOpacity>
                            )}
                        />
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setShowPcnModal(false)}>
                            <Text style={styles.closeBtnText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Client Picker Modal */}
            <Modal
                transparent={true}
                visible={showClientModal}
                animationType="slide"
                onRequestClose={() => setShowClientModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Client</Text>
                        <FlatList
                            data={clients}
                            keyExtractor={(item, index) => index.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity 
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setClientName(item?.client_name || item?.name || (typeof item === 'string' ? item : ""));
                                        setShowClientModal(false);
                                    }}
                                >
                                    <Text style={styles.modalItemText}>{item?.client_name || item?.name || (typeof item === 'string' ? item : "")}</Text>
                                </TouchableOpacity>
                            )}
                        />
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setShowClientModal(false)}>
                            <Text style={styles.closeBtnText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </MainView>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: "#FAA307",
        borderBottomWidth: 1,
        borderBottomColor: "#E09000",
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#fff",
    },
    userSub: {
        fontSize: 12,
        color: "#fff",
        opacity: 0.9,
    },
    logoutBtn: {
        backgroundColor: "rgba(255, 255, 255, 0.2)",
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 5,
    },
    logoutText: {
        color: "#fff",
        fontWeight: "bold",
    },
    container: {
        flex: 1,
        backgroundColor: "#f9f9f9",
    },
    scrollContent: {
        padding: 10,
        paddingBottom: 40,
    },
    section: {
        backgroundColor: "#fff",
        borderRadius: 6,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: "#eee",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 1,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 10,
    },
    dateTimeText: {
        fontSize: 14,
        color: "#666",
        marginBottom: 10,
        fontWeight: "500",
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 6,
    },
    label: {
        width: 100,
        fontSize: 14,
        fontWeight: "600",
        color: "#444",
    },
    dropdownTrigger: {
        flex: 1,
        height: 40,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 5,
        paddingHorizontal: 10,
        backgroundColor: "#fff",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    dropdownPlaceholder: {
        color: "#aaa",
        fontSize: 14,
    },
    dropdownSelectedText: {
        color: "#333",
        fontSize: 14,
        fontWeight: "500",
    },
    arrowIcon: {
        color: "#666",
        fontSize: 10,
    },
    loader: {
        marginVertical: 10,
    },
    errorText: {
        color: "red",
        textAlign: "center",
        marginVertical: 5,
    },
    actionsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 15,
    },
    actionBtn: {
        flex: 0.48,
        height: 45,
        borderRadius: 5,
        justifyContent: "center",
        alignItems: "center",
    },
    punchInBtn: {
        backgroundColor: "#FAA307",
    },
    punchOutBtn: {
        backgroundColor: "#03071E",
    },
    actionBtnText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 14,
    },
    listContainer: {
        marginTop: 4,
    },
    reportItem: {
        backgroundColor: "#fdfdfd",
        borderRadius: 6,
        padding: 10,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#f0f0f0",
    },
    reportHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottomWidth: 1,
        borderBottomColor: "#f5f5f5",
        paddingBottom: 8,
        marginBottom: 8,
    },
    reportClinic: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#333",
        flex: 1,
        marginRight: 10,
    },
    activeBadge: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#2a9d8f",
        backgroundColor: "#e8f5e9",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 4,
        overflow: "hidden",
    },
    leaveBadge: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#e63946",
        backgroundColor: "#ffebee",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 4,
        overflow: "hidden",
    },
    reportDetailsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    detailCol: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 10,
        color: "#999",
        textTransform: "uppercase",
        fontWeight: "600",
        marginBottom: 2,
    },
    detailValue: {
        fontSize: 12,
        color: "#444",
        fontWeight: "500",
    },
    punchTimeIn: {
        fontSize: 13,
        color: "#FAA307",
        fontWeight: "bold",
    },
    punchTimeOut: {
        fontSize: 13,
        color: "#03071E",
        fontWeight: "bold",
    },
    noDataText: {
        textAlign: "center",
        color: "#888",
        marginTop: 10,
        fontStyle: "italic",
    },
    // Modal picker styles
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        padding: 20,
        maxHeight: "60%",
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 15,
        textAlign: "center",
    },
    modalItem: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    modalItemText: {
        fontSize: 16,
        color: "#444",
        textAlign: "center",
    },
    closeBtn: {
        backgroundColor: "#eee",
        paddingVertical: 12,
        borderRadius: 5,
        marginTop: 15,
        justifyContent: "center",
        alignItems: "center",
    },
    closeBtnText: {
        color: "#333",
        fontSize: 15,
        fontWeight: "bold",
    }
});