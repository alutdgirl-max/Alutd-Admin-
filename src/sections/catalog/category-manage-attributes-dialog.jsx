import { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Switch from '@mui/material/Switch';
import MenuItem from '@mui/material/MenuItem';
import Accordion from '@mui/material/Accordion';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import Autocomplete from '@mui/material/Autocomplete';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import InputAdornment from '@mui/material/InputAdornment';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import FormControlLabel from '@mui/material/FormControlLabel';

import axios from 'src/lib/axios';
import { ENDPOINTS } from 'src/redux/api/endpoints';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';

const ATTRIBUTE_TYPE_OPTIONS = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'select', label: 'Dropdown' },
  { value: 'multiSelect', label: 'Multi-select' },
];

const EMPTY_OPTION = {
  inputValue: '',
  isNew: false,
  code: '',
  dataType: 'text',
  id: '',
  label: '',
  name: '',
  values: [],
};

export function CategoryManageAttributesDialog({ open, onClose, category, onSaved }) {
  const [availableAttributes, setAvailableAttributes] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [attributePickerValue, setAttributePickerValue] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [draggingId, setDraggingId] = useState(null);

  useEffect(() => {
    if (!open || !category?.id) {
      return undefined;
    }

    let active = true;

    const loadCategoryAttributes = async () => {
      setIsLoading(true);
      setSubmitError('');
      setValidationErrors({});

      try {
        const response = await axios.get(ENDPOINTS.admin.categories.attributes.show(category.id));
        const responseAttributes = response?.data?.data?.attributes ?? [];
        const responseAvailableAttributes = response?.data?.data?.availableAttributes ?? [];

        if (!active) {
          return;
        }

        setAvailableAttributes(responseAvailableAttributes.map(mapAvailableAttribute));
        setAttributes(responseAttributes.map(mapManagedAttribute));
      } catch (error) {
        if (!active) {
          return;
        }

        setSubmitError(error.message || 'Failed to load category attributes.');
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadCategoryAttributes();

    return () => {
      active = false;
    };
  }, [category?.id, open]);

  useEffect(() => {
    if (!open) {
      setAvailableAttributes([]);
      setAttributes([]);
      setIsLoading(false);
      setIsSubmitting(false);
      setSearch('');
      setAttributePickerValue(null);
      setSubmitError('');
      setValidationErrors({});
      setDraggingId(null);
    }
  }, [open]);

  const filteredAttributes = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return attributes;
    }

    return attributes.filter(
      (attribute) =>
        attribute.name.toLowerCase().includes(keyword) ||
        attribute.code.toLowerCase().includes(keyword)
    );
  }, [attributes, search]);

  const isValid = useMemo(() => {
    if (!attributes.length) {
      return true;
    }

    const seen = new Set();

    for (const attribute of attributes) {
      const key = attribute.attributeId || attribute.code.toLowerCase();

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);

      if (!attribute.name.trim() || !attribute.code.trim()) {
        return false;
      }

      if (['select', 'multiSelect'].includes(attribute.dataType) && !attribute.values.length) {
        return false;
      }

      if (
        attribute.dataType === 'number' &&
        attribute.minValue !== '' &&
        attribute.maxValue !== '' &&
        Number(attribute.minValue) > Number(attribute.maxValue)
      ) {
        return false;
      }
    }

    return true;
  }, [attributes]);

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }

    onClose();
  };

  const handleAddAttribute = () => {
    if (!attributePickerValue) {
      return;
    }

    const nextAttribute = mapPickerValueToManagedAttribute(attributePickerValue);

    const duplicate = attributes.some(
      (attribute) =>
        attribute.attributeId === nextAttribute.attributeId ||
        attribute.code.toLowerCase() === nextAttribute.code.toLowerCase()
    );

    if (duplicate) {
      toast.error('This attribute is already added.');
      return;
    }

    setAttributes((current) => [
      ...current,
      {
        ...nextAttribute,
        sortOrder: current.length,
      },
    ]);
    setAttributePickerValue(null);
  };

  const handleChangeAttribute = (id, field, value) => {
    setAttributes((current) =>
      current.map((attribute) => {
        if (attribute.id !== id) {
          return attribute;
        }

        if (field === 'dataType') {
          return {
            ...attribute,
            dataType: value,
            minValue: value === 'number' ? attribute.minValue : '',
            maxValue: value === 'number' ? attribute.maxValue : '',
            values: ['select', 'multiSelect'].includes(value) ? attribute.values : [],
          };
        }

        if (field === 'useGlobalOptions') {
          return {
            ...attribute,
            useGlobalOptions: value,
          };
        }

        return {
          ...attribute,
          [field]: value,
        };
      })
    );
  };

  const handleRemoveAttribute = (id) => {
    setAttributes((current) =>
      current.filter((attribute) => attribute.id !== id).map((attribute, index) => ({
        ...attribute,
        sortOrder: index,
      }))
    );
  };

  const handleDragStart = (id) => {
    setDraggingId(id);
  };

  const handleDrop = (targetId) => {
    if (!draggingId || draggingId === targetId) {
      setDraggingId(null);
      return;
    }

    setAttributes((current) => {
      const currentIndex = current.findIndex((item) => item.id === draggingId);
      const targetIndex = current.findIndex((item) => item.id === targetId);

      if (currentIndex === -1 || targetIndex === -1) {
        return current;
      }

      const next = [...current];
      const [moved] = next.splice(currentIndex, 1);
      next.splice(targetIndex, 0, moved);

      return next.map((item, index) => ({
        ...item,
        sortOrder: index,
      }));
    });

    setDraggingId(null);
  };

  const handleSave = async () => {
    if (!isValid) {
      setSubmitError('Please resolve the invalid attribute configuration before saving.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    setValidationErrors({});

    try {
      const payload = {
        attributes: attributes.map((attribute) => ({
          id: isPersistedId(attribute.id) ? attribute.id : undefined,
          attributeId: attribute.attributeId || undefined,
          name: attribute.attributeId ? undefined : attribute.name.trim(),
          code: attribute.attributeId ? undefined : attribute.code.trim(),
          dataType: attribute.dataType,
          isRequired: attribute.isRequired,
          useGlobalOptions: attribute.useGlobalOptions,
          values:
            ['select', 'multiSelect'].includes(attribute.dataType) ? attribute.values : undefined,
          minValue:
            attribute.dataType === 'number' && attribute.minValue !== ''
              ? Number(attribute.minValue)
              : undefined,
          maxValue:
            attribute.dataType === 'number' && attribute.maxValue !== ''
              ? Number(attribute.maxValue)
              : undefined,
        })),
      };

      await axios.post(ENDPOINTS.admin.categories.attributes.save(category.id), payload);
      toast.success('Category attributes saved successfully!');
      onSaved?.();
      onClose();
    } catch (error) {
      setValidationErrors(error?.errors ?? {});
      setSubmitError(error.message || 'Failed to save category attributes.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog fullWidth maxWidth="md" open={open} onClose={handleClose}>
      <DialogTitle>Manage Attributes</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="flex-start">
            <TextField
              fullWidth
              placeholder="Search mapped attributes"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="eva:search-fill" />
                  </InputAdornment>
                ),
              }}
            />

            <Autocomplete
              fullWidth
              freeSolo
              value={attributePickerValue}
              options={availableAttributes}
              getOptionLabel={(option) => {
                if (typeof option === 'string') {
                  return option;
                }

                return option.label || option.name || '';
              }}
              filterOptions={(options, params) => {
                const filtered = options.filter((option) =>
                  option.label.toLowerCase().includes(params.inputValue.trim().toLowerCase())
                );

                const inputValue = params.inputValue.trim();

                if (
                  inputValue &&
                  !options.some((option) => option.label.toLowerCase() === inputValue.toLowerCase())
                ) {
                  filtered.push({
                    ...EMPTY_OPTION,
                    inputValue,
                    isNew: true,
                    code: slugify(inputValue),
                    label: `Create "${inputValue}"`,
                    name: inputValue,
                  });
                }

                return filtered;
              }}
              onChange={(_, value) => setAttributePickerValue(value)}
              renderInput={(params) => (
                <TextField {...params} label="Attribute" placeholder="Choose or create attribute" />
              )}
            />

            <Button
              variant="contained"
              sx={{ minWidth: 140 }}
              onClick={handleAddAttribute}
              disabled={!attributePickerValue}
            >
              Add Attribute
            </Button>
          </Stack>

          <Stack spacing={2}>
            {filteredAttributes.map((attribute) => (
              <Accordion
                key={attribute.id}
                defaultExpanded
                disableGutters
                draggable
                onDragStart={() => handleDragStart(attribute.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => handleDrop(attribute.id)}
                sx={{ borderRadius: 2, border: (theme) => `1px solid ${theme.vars.palette.divider}` }}
              >
                <AccordionSummary expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" />}>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    sx={{ width: '100%', pr: 1 }}
                  >
                    <Iconify icon="custom:drag-dots-fill" sx={{ color: 'text.secondary' }} />

                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography variant="subtitle2">{attribute.name}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {attribute.code}
                      </Typography>
                    </Box>

                    <Label variant="soft">{getAttributeTypeLabel(attribute.dataType)}</Label>

                    <IconButton
                      color="error"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleRemoveAttribute(attribute.id);
                      }}
                    >
                      <Iconify icon="solar:trash-bin-trash-bold" />
                    </IconButton>
                  </Stack>
                </AccordionSummary>

                <AccordionDetails>
                  <Stack spacing={2.5}>
                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                      <TextField
                        fullWidth
                        label="Attribute name"
                        value={attribute.name}
                        onChange={(event) =>
                          handleChangeAttribute(attribute.id, 'name', event.target.value)
                        }
                        disabled={Boolean(attribute.attributeId)}
                      />
                      <TextField
                        fullWidth
                        label="Code"
                        value={attribute.code}
                        onChange={(event) =>
                          handleChangeAttribute(attribute.id, 'code', slugify(event.target.value))
                        }
                        disabled={Boolean(attribute.attributeId)}
                      />
                    </Stack>

                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                      <TextField
                        select
                        fullWidth
                        label="Attribute type"
                        value={attribute.dataType}
                        onChange={(event) =>
                          handleChangeAttribute(attribute.id, 'dataType', event.target.value)
                        }
                      >
                        {ATTRIBUTE_TYPE_OPTIONS.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </TextField>

                      <Card variant="outlined" sx={{ flexGrow: 1, px: 2, py: 1.5 }}>
                        <Stack direction="row" spacing={3} flexWrap="wrap">
                          <FormControlLabel
                            control={
                              <Switch
                                checked={attribute.useGlobalOptions}
                                onChange={(event) =>
                                  handleChangeAttribute(
                                    attribute.id,
                                    'useGlobalOptions',
                                    event.target.checked
                                  )
                                }
                              />
                            }
                            label="Use global values"
                          />
                          <FormControlLabel
                            control={
                              <Switch
                                checked={attribute.isRequired}
                                onChange={(event) =>
                                  handleChangeAttribute(
                                    attribute.id,
                                    'isRequired',
                                    event.target.checked
                                  )
                                }
                              />
                            }
                            label="Required"
                          />
                        </Stack>
                      </Card>
                    </Stack>

                    {attribute.dataType === 'number' ? (
                      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                        <TextField
                          fullWidth
                          type="number"
                          label="Minimum value"
                          value={attribute.minValue}
                          onChange={(event) =>
                            handleChangeAttribute(attribute.id, 'minValue', event.target.value)
                          }
                        />
                        <TextField
                          fullWidth
                          type="number"
                          label="Maximum value"
                          value={attribute.maxValue}
                          onChange={(event) =>
                            handleChangeAttribute(attribute.id, 'maxValue', event.target.value)
                          }
                        />
                      </Stack>
                    ) : null}

                    {['select', 'multiSelect'].includes(attribute.dataType) ? (
                      <Autocomplete
                        multiple
                        freeSolo
                        options={[]}
                        value={attribute.values}
                        onChange={(_, value) => {
                          handleChangeAttribute(
                            attribute.id,
                            'values',
                            dedupeValues(value.map((item) => String(item)))
                          );
                        }}
                        renderTags={(value, getTagProps) =>
                          value.map((option, index) => (
                            <Chip {...getTagProps({ index })} key={`${option}-${index}`} label={option} />
                          ))
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label={attribute.useGlobalOptions ? 'Global values' : 'Override values'}
                            helperText="Type a value and press Enter"
                          />
                        )}
                      />
                    ) : null}

                    {renderValidationHint(attribute, validationErrors)}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            ))}

            {!filteredAttributes.length && !isLoading ? (
              <Alert severity="info">No mapped attributes found for this category.</Alert>
            ) : null}
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <LoadingButton
          variant="contained"
          loading={isSubmitting}
          onClick={handleSave}
          disabled={!isValid || isLoading}
        >
          Save
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}

function mapAvailableAttribute(attribute) {
  return {
    ...attribute,
    label: attribute.name,
    values: attribute.values ?? [],
  };
}

function mapManagedAttribute(attribute) {
  return {
    id: attribute.id,
    attributeId: attribute.attributeId,
    name: attribute.name,
    code: attribute.code,
    dataType: attribute.dataType,
    isRequired: attribute.isRequired,
    useGlobalOptions: attribute.useGlobalOptions,
    minValue: attribute.minValue ?? '',
    maxValue: attribute.maxValue ?? '',
    sortOrder: attribute.sortOrder,
    values: dedupeValues(attribute.values ?? []),
  };
}

function mapPickerValueToManagedAttribute(option) {
  if (typeof option === 'string') {
    return {
      id: `new-${slugify(option)}`,
      attributeId: null,
      name: option,
      code: slugify(option),
      dataType: 'text',
      isRequired: false,
      useGlobalOptions: true,
      minValue: '',
      maxValue: '',
      values: [],
      sortOrder: 0,
    };
  }

  if (option.isNew) {
    return {
      id: `new-${option.code}`,
      attributeId: null,
      name: option.name,
      code: option.code,
      dataType: 'text',
      isRequired: false,
      useGlobalOptions: true,
      minValue: '',
      maxValue: '',
      values: [],
      sortOrder: 0,
    };
  }

  return {
    id: `existing-${option.id}`,
    attributeId: option.id,
    name: option.name,
    code: option.code,
    dataType: option.dataType,
    isRequired: false,
    useGlobalOptions: true,
    minValue: '',
    maxValue: '',
    values: dedupeValues(option.values ?? []),
    sortOrder: 0,
  };
}

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function dedupeValues(values) {
  const seen = new Set();

  return values
    .map((value) => value.trim())
    .filter(Boolean)
    .filter((value) => {
      const key = value.toLowerCase();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
}

function getAttributeTypeLabel(type) {
  return ATTRIBUTE_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

function renderValidationHint(attribute, validationErrors) {
  const firstError = Object.entries(validationErrors).find(([key]) =>
    key.includes(attribute.attributeId || attribute.code)
  );

  if (firstError) {
    return <Alert severity="error">{firstError[1]?.[0] ?? 'Invalid attribute configuration.'}</Alert>;
  }

  return null;
}

function isPersistedId(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}
