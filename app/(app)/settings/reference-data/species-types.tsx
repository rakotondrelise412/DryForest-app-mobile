import React, { useCallback, useEffect, useRef, useState } from "react";

import { router } from "expo-router";

import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { useToast } from "@/components/common/ToastProvider";

import speciesTypesService from "@/services/species-type.service";

import type {
  ReferenceDataType,
  ReferenceDataTypeFormData,
  ReferenceDataTypeSearchResult,
  Locale,
} from "@/models/referenceDataType.model";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import Pagination from "@/components/common/Pagination";

import { styles } from "@/assets/css/styles.style";
import { COLORS } from "@/constants/colors";

import { useLanguage } from "@/hooks/useLanguage";
import SpecieTypeForm from "@/components/settings/SpeciesTypesForm";

const PAGE_SIZE = 10;
const SEARCH_DELAY = 400;

export default function SpeciesTypesScreen() {
  const { showToast } = useToast();
  const { language } = useLanguage();

  // ============================================================
  // ÉTATS
  // ============================================================

  const [speciesTypes, setSpeciesTypes] = useState<ReferenceDataType[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [formVisible, setFormVisible] = useState(false);
  const [selectedSpeciesTypes, setSelectedSpeciesTypes] = useState<ReferenceDataType | null>(
    null,
  );

  const [deleteVisible, setDeleteVisible] = useState(false);
  const [speciesTypesToDelete, setSpeciesTypesToDelete] = useState<ReferenceDataType | null>(
    null,
  );

  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ============================================================
  // LANGUE ACTIVE
  // ============================================================

  const getSpecieTypeName = useCallback(
    (specieType: ReferenceDataType): string => {
      const translation = specieType.translations?.find(
        (item) => item.locale === language,
      );

      if (translation?.name) {
        return translation.name;
      }

      const frenchTranslation = specieType.translations?.find(
        (item) => item.locale === "FR",
      );

      if (frenchTranslation?.name) {
        return frenchTranslation.name;
      }

      return (
        specieType.translations?.find((item) => item.name)?.name ?? "Sans nom"
      );
    },
    [language],
  );

  const getSearchPlaceholder = (): string => {
    const placeholders: Record<Locale, string> = {
      FR: "Rechercher type d'espèce...",
      MG: "Hikaroka specie type...",
      EN: "Search specie type...",
    };

    return placeholders[language];
  };

  // ============================================================
  // DEBOUNCE DE LA RECHERCHE
  // ============================================================

  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(() => {
      setDebouncedSearch(searchText.trim());
      setCurrentPage(0);
    }, SEARCH_DELAY);

    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, [searchText]);

  // ============================================================
  // CHARGEMENT BACKEND
  // ============================================================

  const loadSpecieType = useCallback(
    async (page: number) => {
      try {
        setLoading(true);

        if (debouncedSearch) {
          const result: ReferenceDataTypeSearchResult = await speciesTypesService.search({
            name: debouncedSearch,
            page,
            size: PAGE_SIZE,
          });

          setSpeciesTypes(result.content ?? []);
          setTotalPages(result.totalPages);
          setTotalElements(result.totalElements);
        } else {
          const result = await speciesTypesService.findAll(page, PAGE_SIZE);

          setSpeciesTypes(result.content ?? []);
          setTotalPages(result.page.totalPages);
          setTotalElements(result.page.totalElements);
        }

        setCurrentPage(page);
      } catch (error: any) {
        showToast(
          error?.response?.data?.message ??
            "Impossible de charger les types d'espèces.",
          "error",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [debouncedSearch, showToast],
  );

  // ============================================================
  // CHARGEMENT INITIAL ET RECHERCHE
  // ============================================================

  useEffect(() => {
    loadSpecieType(0);
  }, [loadSpecieType]);

  // ============================================================
  // RAFRAÎCHISSEMENT
  // ============================================================

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSpecieType(currentPage);
  };

  // ============================================================
  // PAGINATION
  // ============================================================

  const handlePageChange = (page: number) => {
    if (page < 0 || page >= totalPages || page === currentPage) {
      return;
    }

    loadSpecieType(page);
  };

  // ============================================================
  // FORMULAIRE
  // ============================================================

  const openCreateModal = () => {
    setSelectedSpeciesTypes(null);
    setFormVisible(true);
  };

  const openEditModal = (specieType: ReferenceDataType) => {
    setSelectedSpeciesTypes(specieType);
    setFormVisible(true);
  };

  const closeFormModal = () => {
    if (submitting) return;

    setFormVisible(false);
    setSelectedSpeciesTypes(null);
  };

  const handleSubmit = async (data: ReferenceDataTypeFormData) => {
    try {
      setSubmitting(true);

      if (selectedSpeciesTypes) {
        await speciesTypesService.update(selectedSpeciesTypes.id, data);

        showToast("Le type d'espèce a été modifiée avec succès.", "success");
      } else {
        await speciesTypesService.create(data);

        showToast("Le type d'espèce a été créée avec succès.", "success");
      }

      setFormVisible(false);
      setSelectedSpeciesTypes(null);

      await loadSpecieType(0);
    } catch (error: any) {
      showToast(
        error?.response?.data?.message ??
          "Une erreur est survenue lors de l'enregistrement.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================================
  // SUPPRESSION
  // ============================================================

  const openDeleteModal = (specieType: ReferenceDataType) => {
    setSpeciesTypesToDelete(specieType);
    setDeleteVisible(true);
  };

  const handleDelete = async () => {
    if (!speciesTypesToDelete) return;

    try {
      setSubmitting(true);

      await speciesTypesService.remove(speciesTypesToDelete.id);

      setDeleteVisible(false);
      setSpeciesTypesToDelete(null);

      showToast("Le type d'espèce a été supprimée avec succès.", "success");

      await loadSpecieType(currentPage);
    } catch (error: any) {
      showToast(
        error?.response?.data?.message ??
          "Impossible de supprimer ce type d'espèce.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================================
  // CARTE Types d'espèces
  // ============================================================

  const renderItem = ({ item }: { item: ReferenceDataType }) => (
    <View style={styles.card}>
      <View style={styles.styleInfo}>
        <View style={styles.iconContainer}>
          <Ionicons name="pricetags-outline" size={24} color={COLORS.primary} />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.styleName} numberOfLines={2}>
            {getSpecieTypeName(item)}
          </Text>

          <Text style={styles.styleId}>Identifiant : {item.id}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => openEditModal(item)}
          accessibilityLabel={`Modifier le type d'espèce ${getSpecieTypeName(item)}`}
        >
          <Ionicons name="create-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => openDeleteModal(item)}
          accessibilityLabel={`Supprimer le type d'espèce ${getSpecieTypeName(item)}`}
        >
          <Ionicons name="trash-outline" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  // ============================================================
  // INTERFACE
  // ============================================================

  return (
    <View style={styles.container}>
      {/* RETOUR */}

      <TouchableOpacity
        onPress={() => router.push("/(app)/settings/reference-data")}
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 12,
        }}
        activeOpacity={0.7}
      >
        <Ionicons name="arrow-back" size={22} color={COLORS.primary} />

        <Text
          style={{
            color: COLORS.primary,
            marginLeft: 6,
            fontWeight: "600",
          }}
        >
          Retour aux données de référence
        </Text>
      </TouchableOpacity>

      {/* EN-TÊTE */}

      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>Gestion des types d'espèces</Text>

          <Text style={styles.subtitle}>
            {totalElements} type(s) d'espèce(s) enregistré(s)
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={openCreateModal}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={22} color={COLORS.white} />

          <Text style={styles.addButtonText}>Ajouter</Text>
        </TouchableOpacity>
      </View>

      {/* RECHERCHE */}

      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={20}
          color={COLORS.textMutedDark}
        />

        <TextInput
          style={styles.searchInput}
          value={searchText}
          onChangeText={setSearchText}
          placeholder={getSearchPlaceholder()}
          placeholderTextColor={COLORS.textPlaceholder}
          returnKeyType="search"
          autoCapitalize="none"
        />

        {searchText.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setSearchText("")}
          >
            <Ionicons
              name="close-circle"
              size={20}
              color={COLORS.textMutedDark}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* LISTE */}

      <FlatList
        data={speciesTypes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name={debouncedSearch ? "search-outline" : "pricetags-outline"}
                size={50}
                color={COLORS.primary}
              />

              <Text style={styles.emptyTitle}>
                {debouncedSearch
                  ? "Aucun résultat"
                  : "Aucune type d'espèce disponible"}
              </Text>

              <Text style={styles.emptyText}>
                {debouncedSearch
                  ? "Essayez avec un autre terme de recherche."
                  : "Appuyez sur « Ajouter » pour créer votre première types d'espèce."}
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={PAGE_SIZE}
            onPageChange={handlePageChange}
            disabled={loading}
          />
        }
      />

      {/* CHARGEMENT */}

      {loading && !refreshing && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(255,255,255,0.35)",
          }}
          pointerEvents="none"
        >
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      {/* FORMULAIRE */}

      <SpecieTypeForm
        visible={formVisible}
        specieType={selectedSpeciesTypes}
        loading={submitting}
        language={language}
        onClose={closeFormModal}
        onSubmit={handleSubmit}
      />

      {/* CONFIRMATION SUPPRESSION */}

      <ConfirmDialog
        visible={deleteVisible}
        title="Confirmer la suppression"
        message={`Voulez-vous vraiment supprimer le type d'espèce « ${
          speciesTypesToDelete ? getSpecieTypeName(speciesTypesToDelete) : ""
        } » ? Cette action est irréversible.`}
        loading={submitting}
        onCancel={() => {
          if (submitting) return;

          setDeleteVisible(false);
          setSpeciesTypesToDelete(null);
        }}
        onConfirm={handleDelete}
      />
    </View>
  );
}
