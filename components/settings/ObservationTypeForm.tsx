import React, { useEffect, useState } from "react";

import {
    ActivityIndicator,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import FormModal from "@/components/common/FormModal";

import type {
    ReferenceDataType,
    ReferenceDataTypeFormData,
    Locale,
} from "@/models/referenceDataType.model";

import { styles } from "@/assets/css/cssForm.style";
import { COLORS } from "@/constants/colors";

interface ObservationTypeFormProps {
  visible: boolean;
  observationType: ReferenceDataType | null;
  loading: boolean;
  language: Locale;
  onClose: () => void;
  onSubmit: (data: ReferenceDataTypeFormData) => void;
}

const LANGUAGES: {
  locale: Locale;
  label: string;
  required: boolean;
}[] = [
  { locale: "FR", label: "Français", required: true },
  { locale: "MG", label: "Malagasy", required: false },
  { locale: "EN", label: "English", required: false },
];

export default function ObservationTypeForm({
  visible,
  observationType,
  loading,
  onClose,
  onSubmit,
}: ObservationTypeFormProps) {
  const [names, setNames] = useState<Record<Locale, string>>({
    FR: "",
    MG: "",
    EN: "",
  });

  const [error, setError] = useState("");

  const isEditing = observationType !== null;

  /**
   * Initialise les champs à l'ouverture du formulaire.
   * En modification, récupère les traductions existantes.
   * En création, initialise les champs vides.
   */
  useEffect(() => {
    if (!visible) return;

    const initialNames: Record<Locale, string> = {
      FR: "",
      MG: "",
      EN: "",
    };

    observationType?.translations?.forEach((translation) => {
      initialNames[translation.locale] = translation.name;
    });

    setNames(initialNames);
    setError("");
  }, [visible, observationType]);

  /**
   * Prépare les traductions avant l'envoi.
   */
  const handleSubmit = () => {
    const frenchName = names.FR.trim();

    if (!frenchName) {
      setError("Le nom en français est obligatoire.");
      return;
    }

    const translations = LANGUAGES.flatMap(({ locale }) => {
      const existingTranslation = observationType?.translations.find(
        (translation) => translation.locale === locale,
      );

      const name = names[locale].trim();

      // En modification, conserver la traduction existante
      // si le champ est laissé vide.
      if (existingTranslation) {
        return [
          {
            ...(existingTranslation.id != null
              ? { id: existingTranslation.id }
              : {}),
            locale,
            name: name || existingTranslation.name,
          },
        ];
      }

      // En création, ne pas envoyer les langues facultatives vides.
      if (!name) {
        return [];
      }

      return [
        {
          locale,
          name,
        },
      ];
    });

    onSubmit({ translations });
  };

  /**
   * Met à jour le nom d'une langue.
   */
  const handleNameChange = (locale: Locale, value: string) => {
    setNames((previous) => ({
      ...previous,
      [locale]: value,
    }));

    setError("");
  };

  return (
    <FormModal
      visible={visible}
      title={isEditing ? "Modifier le type d'observation" : "Créer un type d'observation"}
      onClose={onClose}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          {LANGUAGES.map(({ locale, label, required }) => (
            <View key={locale} style={styles.field}>
              <Text style={styles.label}>
                {label}
                {required ? " *" : ""}
              </Text>

              <TextInput
                style={[
                  styles.input,
                  error && locale === "FR" ? styles.inputError : undefined,
                ]}
                value={names[locale]}
                onChangeText={(value) => handleNameChange(locale, value)}
                placeholder={`Nom en ${label.toLowerCase()}`}
                placeholderTextColor={COLORS.textPlaceholder}
                autoCapitalize="sentences"
                maxLength={150}
              />
            </View>
          ))}

          {!!error && <Text style={styles.errorText}>{error}</Text>}

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.disabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.submitText}>
                {isEditing
                  ? "Enregistrer les modifications"
                  : "Créer le type d'observation"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </FormModal>
  );
}
