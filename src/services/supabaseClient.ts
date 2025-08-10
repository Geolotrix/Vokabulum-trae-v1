import { createClient } from '@supabase/supabase-js'
import { Database } from '../types/supabase'

// Initialize Supabase client
// In a real application, these would be environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-supabase-url.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-supabase-anon-key'

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

// Helper functions for data operations

// User profiles
export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  return { data, error }
}

export const updateUserProfile = async (userId: string, updates: any) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
  
  return { data, error }
}

// Vocabulary lists
export const getVocabularyLists = async (userId: string, languageCode?: string) => {
  let query = supabase
    .from('vocabulary_lists')
    .select('*')
    .or(`user_id.eq.${userId},is_public.eq.true`)
    .order('created_at', { ascending: false })
  
  if (languageCode) {
    query = query.eq('language_code', languageCode)
  }
  
  const { data, error } = await query
  
  return { data, error }
}

export const getVocabularyList = async (listId: string) => {
  const { data, error } = await supabase
    .from('vocabulary_lists')
    .select('*, vocabulary_items(*)')
    .eq('id', listId)
    .single()
  
  return { data, error }
}

export const createVocabularyList = async (list: any) => {
  const { data, error } = await supabase
    .from('vocabulary_lists')
    .insert(list)
    .select()
  
  return { data, error }
}

export const updateVocabularyList = async (listId: string, updates: any) => {
  const { data, error } = await supabase
    .from('vocabulary_lists')
    .update(updates)
    .eq('id', listId)
  
  return { data, error }
}

export const deleteVocabularyList = async (listId: string) => {
  const { error } = await supabase
    .from('vocabulary_lists')
    .delete()
    .eq('id', listId)
  
  return { error }
}

// Vocabulary items
export const createVocabularyItem = async (item: any) => {
  const { data, error } = await supabase
    .from('vocabulary_items')
    .insert(item)
    .select()
  
  return { data, error }
}

export const updateVocabularyItem = async (itemId: string, updates: any) => {
  const { data, error } = await supabase
    .from('vocabulary_items')
    .update(updates)
    .eq('id', itemId)
  
  return { data, error }
}

export const deleteVocabularyItem = async (itemId: string) => {
  const { error } = await supabase
    .from('vocabulary_items')
    .delete()
    .eq('id', itemId)
  
  return { error }
}

// Learning progress
export const getLearningProgress = async (userId: string, listId?: string) => {
  let query = supabase
    .from('learning_progress')
    .select('*')
    .eq('user_id', userId)
  
  if (listId) {
    query = query.eq('list_id', listId)
  }
  
  const { data, error } = await query
  
  return { data, error }
}

export const updateLearningProgress = async (progressId: string, updates: any) => {
  const { data, error } = await supabase
    .from('learning_progress')
    .update(updates)
    .eq('id', progressId)
  
  return { data, error }
}

export const createLearningProgress = async (progress: any) => {
  const { data, error } = await supabase
    .from('learning_progress')
    .insert(progress)
    .select()
  
  return { data, error }
}

// Statistics
export const getUserStatistics = async (userId: string) => {
  const { data, error } = await supabase
    .from('statistics')
    .select('*')
    .eq('user_id', userId)
    .single()
  
  return { data, error }
}

export const updateUserStatistics = async (userId: string, updates: any) => {
  const { data, error } = await supabase
    .from('statistics')
    .update(updates)
    .eq('user_id', userId)
  
  return { data, error }
}