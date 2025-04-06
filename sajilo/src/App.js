import Layout from './components/Layout/Layout'
import { GeoapifyContext } from '@geoapify/react-geocoder-autocomplete';



function App() {
  return <GeoapifyContext apiKey="70982f5ded674a84abaa673ee6b6d2c7"><Layout /></GeoapifyContext>;
}

export default App;
