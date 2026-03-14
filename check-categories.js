const { supabase } = require('./lib/supabase');

async function checkCategories() {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching categories:', error);
      return;
    }

    console.log('Available categories:');
    data.forEach(category => {
      console.log(`- ${category.name} (slug: ${category.slug})`);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}

checkCategories();