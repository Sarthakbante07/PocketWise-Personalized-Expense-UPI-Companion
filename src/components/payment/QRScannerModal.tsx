import React, { useEffect, useRef } from "react";

import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Linking,
} from "react-native";

import { CameraView, useCameraPermissions } from "expo-camera";

import { COLORS } from "../../theme/colors";

interface Props {
  visible: boolean;
  onClose: () => void;
  onCodeScanned: (data: string) => void;
}

const QRScannerModal: React.FC<Props> = ({
  visible,
  onClose,
  onCodeScanned,
}) => {
  const [permission, requestPermission] = useCameraPermissions();

  const scannedRef = useRef(false);
  const requestedRef = useRef(false);

  

  // Request camera permission automatically on first opening.
  useEffect(() => {
    if (!visible) {
      scannedRef.current = false;
      requestedRef.current = false;
      return;
    }

    if (permission && !permission.granted && !requestedRef.current) {
      requestedRef.current = true;
      requestPermission();
    }
  }, [visible, permission, requestPermission]);

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (scannedRef.current) return;

    scannedRef.current = true;
    onCodeScanned(data);
  };

  const handleRetryPermission = async () => {
    requestedRef.current = true;
    await requestPermission();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {permission?.granted ? (
          <>
            <CameraView
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
              }}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ["qr"],
              }}
              onBarcodeScanned={handleBarcodeScanned}
            />

            <View style={styles.overlay}>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>

              <View style={styles.instructionContainer}>
                <Text style={styles.title}>Scan QR Code</Text>

                <Text style={styles.subtitle}>
                  Align the UPI QR code inside the frame
                </Text>
              </View>

              <View style={styles.scanFrame}>
                <View style={styles.scanLine} />
              </View>

              <Text style={styles.footerText}>
                Scan a valid UPI payment QR code
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.permissionContainer}>
            <Text style={styles.permissionTitle}>
              Camera Permission Required
            </Text>

            <Text style={styles.permissionText}>
              Allow camera access to scan payment QR codes.
            </Text>

            {permission?.canAskAgain ? (
              <TouchableOpacity
                style={styles.permissionButton}
                onPress={handleRetryPermission}
              >
                <Text style={styles.permissionButtonText}>
                  Grant Permission
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.permissionButton}
                onPress={() => Linking.openSettings()}
              >
                <Text style={styles.permissionButtonText}>Open Settings</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },

  overlay: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.25)",
  },

  closeButton: {
    alignSelf: "flex-start",
    marginTop: 55,
    marginLeft: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },

  closeText: {
    color: "#FFFFFF",
    fontSize: 22,
  },

  instructionContainer: {
    marginTop: 65,
    alignItems: "center",
  },

  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  subtitle: {
    color: "#FFFFFF",
    fontSize: 14,
    marginTop: 10,
  },

  scanFrame: {
    width: 260,
    height: 260,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    borderRadius: 20,
    marginTop: 65,
    justifyContent: "center",
    alignItems: "center",
  },

  scanLine: {
    width: "90%",
    height: 2,
    backgroundColor: "#4ADE80",
  },

  footerText: {
    color: "#FFFFFF",
    fontSize: 14,
    marginTop: 35,
  },

  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#FFFFFF",
  },

  permissionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  permissionText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 25,
  },

  permissionButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 10,
  },

  permissionButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  cancelText: {
    color: COLORS.textSecondary,
    marginTop: 20,
  },
});

export default QRScannerModal;
